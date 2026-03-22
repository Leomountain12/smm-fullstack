

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import logging

from app.database import get_db
from app.models import Service, User
from app.schemas import ServiceResponse
from app.routes.auth import get_current_user
from app.services.peakerr import PeakerrService

logger = logging.getLogger(__name__)

router = APIRouter()
peakerr_service = PeakerrService()

@router.get("/", response_model=List[ServiceResponse])
async def get_services(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    platform: Optional[str] = Query(None, description="Filter by platform"),
    category: Optional[str] = Query(None, description="Filter by category"),
    search: Optional[str] = Query(None, description="Search by name")
):
    """Get all available services"""
    try:
        query = db.query(Service)
        
        if platform:
            query = query.filter(Service.platform == platform)
        
        if category:
            query = query.filter(Service.category == category)
        
        if search:
            query = query.filter(Service.name.ilike(f"%{search}%"))
        
        services = query.filter(Service.is_active == True).order_by(Service.name).all()
        
        # If no services in DB, fetch from Peakerr (but don't await here - handle separately)
        if not services:
            # Try to fetch services in background
            try:
                # Call refresh without admin check since this is automatic
                await fetch_and_save_services(db)
                services = query.filter(Service.is_active == True).order_by(Service.name).all()
            except Exception as e:
                logger.error(f"Failed to auto-refresh services: {e}")
        
        return services
        
    except Exception as e:
        logger.error(f"Error fetching services: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch services: {str(e)}"
        )

@router.get("/{service_id}", response_model=ServiceResponse)
async def get_service(
    service_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific service by ID"""
    service = db.query(Service).filter(Service.service_id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service

@router.post("/refresh", response_model=dict)
async def refresh_services(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Refresh services from Peakerr API (Admin only)"""
    # Check if user is admin
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    try:
        # Fetch services from Peakerr
        services_data = await peakerr_service.get_services()
        
        if not services_data:
            raise HTTPException(status_code=500, detail="Failed to fetch services from Peakerr")
        
        count = 0
        for service in services_data:
            existing = db.query(Service).filter(Service.service_id == str(service["service"])).first()
            
            if existing:
                # Update existing service
                existing.name = service["name"]
                existing.category = service.get("category")
                existing.price = float(service["rate"])
                existing.min_quantity = service.get("min", 1)
                existing.max_quantity = service.get("max", 10000)
                existing.platform = service.get("type")
                existing.is_active = True
            else:
                # Create new service
                db_service = Service(
                    service_id=str(service["service"]),
                    name=service["name"],
                    category=service.get("category"),
                    price=float(service["rate"]),
                    min_quantity=service.get("min", 1),
                    max_quantity=service.get("max", 10000),
                    description=service.get("description"),
                    platform=service.get("type"),
                    is_active=True
                )
                db.add(db_service)
            
            count += 1
        
        db.commit()
        return {"message": f"Services refreshed successfully", "count": count}
    
    except Exception as e:
        logger.error(f"Error refreshing services: {str(e)}")
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to refresh services: {str(e)}"
        )

# Helper function to fetch and save services without admin check
async def fetch_and_save_services(db: Session):
    """Fetch services from Peakerr and save to database (no admin check)"""
    try:
        services_data = await peakerr_service.get_services()
        
        if not services_data:
            return 0
        
        count = 0
        for service in services_data:
            existing = db.query(Service).filter(Service.service_id == str(service["service"])).first()
            
            if not existing:
                # Only create new services, don't update existing ones in auto-refresh
                db_service = Service(
                    service_id=str(service["service"]),
                    name=service["name"],
                    category=service.get("category"),
                    price=float(service["rate"]),
                    min_quantity=service.get("min", 1),
                    max_quantity=service.get("max", 10000),
                    description=service.get("description"),
                    platform=service.get("type"),
                    is_active=True
                )
                db.add(db_service)
                count += 1
        
        db.commit()
        return count
    
    except Exception as e:
        logger.error(f"Error in fetch_and_save_services: {str(e)}")
        return 0

@router.get("/categories", response_model=List[str])
async def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all service categories"""
    categories = db.query(Service.category).filter(
        Service.category.isnot(None),
        Service.is_active == True
    ).distinct().all()
    
    return [cat[0] for cat in categories if cat[0]]

@router.get("/platforms", response_model=List[str])
async def get_platforms(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all service platforms"""
    platforms = db.query(Service.platform).filter(
        Service.platform.isnot(None),
        Service.is_active == True
    ).distinct().all()
    
    return [plat[0] for plat in platforms if plat[0]]