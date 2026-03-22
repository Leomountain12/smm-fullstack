from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import logging

from app.database import get_db
from app.models import User, Order, Service, Wallet, Transaction, TransactionType, TransactionStatus, OrderStatus
from app.schemas import CreateOrderRequest, OrderResponse, OrderStatusResponse
from app.routes.auth import get_current_user
from app.services.peakerr import PeakerrService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter()
peakerr_service = PeakerrService()

# ============ ROOT ORDERS ENDPOINT ============
@router.get("/", response_model=List[OrderResponse])
async def get_root_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = Query(50, ge=1, le=100, description="Number of records to return"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    status: Optional[str] = Query(None, description="Filter by order status")
):
    """
    Get all orders for the current user (root endpoint)
    This endpoint responds to GET /api/orders/
    """
    try:
        # Build query
        query = db.query(Order).filter(Order.user_id == current_user.id)
        
        # Apply status filter
        if status:
            try:
                status_enum = OrderStatus(status.lower())
                query = query.filter(Order.status == status_enum)
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid status: {status}")
        
        # Get orders with pagination
        orders = query.order_by(Order.created_at.desc()).limit(limit).offset(skip).all()
        
        # Prepare response with service names
        result = []
        for order in orders:
            service = db.query(Service).filter(Service.id == order.service_id).first()
            result.append({
                "id": order.id,
                "order_reference": order.order_reference,
                "service_name": service.name if service else "Unknown Service",
                "quantity": order.quantity,
                "link": order.link,
                "amount": order.amount,
                "status": order.status.value,
                "start_count": order.start_count,
                "remains": order.remains,
                "created_at": order.created_at.isoformat()
            })
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching orders: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch orders: {str(e)}"
        )

# ============ CREATE ORDER ============
@router.post("/create", response_model=OrderResponse, status_code=201)
async def create_order(
    order_data: CreateOrderRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new order for social media services
    
    - **service_id**: The ID of the service from Peakerr
    - **quantity**: Number of units to order (followers, likes, views, etc.)
    - **link**: The target URL (Instagram post, YouTube video, etc.)
    """
    try:
        # Get service details from database
        service = db.query(Service).filter(Service.service_id == order_data.service_id).first()
        
        if not service:
            raise HTTPException(
                status_code=404, 
                detail=f"Service with ID {order_data.service_id} not found"
            )
        
        if not service.is_active:
            raise HTTPException(
                status_code=400, 
                detail="This service is currently unavailable"
            )
        
        # Validate quantity
        if order_data.quantity < service.min_quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Minimum quantity for this service is {service.min_quantity}"
            )
        
        if order_data.quantity > service.max_quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Maximum quantity for this service is {service.max_quantity}"
            )
        
        # Calculate total amount
        total_amount = service.price * order_data.quantity
        
        # Get user's wallet
        wallet = db.query(Wallet).filter(Wallet.user_id == current_user.id).first()
        
        if not wallet:
            raise HTTPException(
                status_code=404, 
                detail="Wallet not found. Please contact support."
            )
        
        # Check if user has sufficient balance
        if wallet.balance < total_amount:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient balance. Available: ${wallet.balance:.2f}, Required: ${total_amount:.2f}"
            )
        
        # Generate unique order reference
        order_reference = f"ORD-{uuid.uuid4().hex[:12].upper()}"
        
        # Create order record
        order = Order(
            user_id=current_user.id,
            service_id=service.id,
            order_reference=order_reference,
            quantity=order_data.quantity,
            link=order_data.link,
            amount=total_amount,
            status=OrderStatus.PENDING
        )
        db.add(order)
        
        # Create transaction record
        transaction = Transaction(
            user_id=current_user.id,
            amount=total_amount,
            type=TransactionType.ORDER_PAYMENT,
            status=TransactionStatus.PENDING,
            reference=f"TRX-{order_reference}",
            description=f"Payment for order {order_reference} - {service.name} x{order_data.quantity}"
        )
        db.add(transaction)
        
        # Deduct from wallet
        wallet.balance -= total_amount
        
        # Commit to get order ID
        db.flush()
        
        logger.info(f"Order {order_reference} created for user {current_user.id}, amount: ${total_amount}")
        
        # Submit to Peakerr API
        try:
            peakerr_result = await peakerr_service.create_order(
                service_id=order_data.service_id,
                quantity=order_data.quantity,
                link=order_data.link
            )
            
            logger.info(f"Peakerr response for order {order_reference}: {peakerr_result}")
            
            if peakerr_result.get("order"):
                # Success - update order with Peakerr order ID
                order.peakerr_order_id = str(peakerr_result["order"])
                order.status = OrderStatus.PROCESSING
                transaction.status = TransactionStatus.SUCCESS
                db.commit()
                
                logger.info(f"Order {order_reference} submitted to Peakerr successfully")
                
            else:
                # Peakerr returned error
                error_msg = peakerr_result.get('error', 'Unknown error from Peakerr')
                order.status = OrderStatus.FAILED
                transaction.status = TransactionStatus.FAILED
                
                # Refund the wallet
                wallet.balance += total_amount
                
                db.commit()
                
                logger.error(f"Peakerr error for order {order_reference}: {error_msg}")
                
                raise HTTPException(
                    status_code=400,
                    detail=f"Service provider error: {error_msg}"
                )
                
        except Exception as e:
            # Rollback transaction
            db.rollback()
            
            # Ensure wallet is refunded if deduction happened
            wallet_check = db.query(Wallet).filter(Wallet.user_id == current_user.id).first()
            if wallet_check.balance < wallet.balance + total_amount:
                wallet_check.balance += total_amount
                db.commit()
            
            logger.error(f"Exception creating order {order_reference}: {str(e)}")
            
            raise HTTPException(
                status_code=500,
                detail=f"Failed to create order: {str(e)}"
            )
        
        # Prepare response
        db.refresh(order)
        
        return {
            "id": order.id,
            "order_reference": order.order_reference,
            "service_name": service.name,
            "quantity": order.quantity,
            "link": order.link,
            "amount": order.amount,
            "status": order.status.value,
            "start_count": order.start_count,
            "remains": order.remains,
            "created_at": order.created_at.isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in create_order: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"An unexpected error occurred: {str(e)}"
        )

# ============ ORDER HISTORY ============
@router.get("/history", response_model=List[OrderResponse])
async def get_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = Query(50, ge=1, le=100, description="Number of records to return"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    status: Optional[str] = Query(None, description="Filter by order status"),
    search: Optional[str] = Query(None, description="Search by order reference")
):
    """
    Get user's order history with pagination and filters
    """
    try:
        # Build query
        query = db.query(Order).filter(Order.user_id == current_user.id)
        
        # Apply status filter
        if status:
            try:
                status_enum = OrderStatus(status.lower())
                query = query.filter(Order.status == status_enum)
            except ValueError:
                raise HTTPException(status_code=400, detail=f"Invalid status: {status}")
        
        # Apply search filter
        if search:
            query = query.filter(Order.order_reference.ilike(f"%{search}%"))
        
        # Get orders with pagination
        orders = query.order_by(Order.created_at.desc()).limit(limit).offset(skip).all()
        
        # Prepare response with service names
        result = []
        for order in orders:
            service = db.query(Service).filter(Service.id == order.service_id).first()
            result.append({
                "id": order.id,
                "order_reference": order.order_reference,
                "service_name": service.name if service else "Unknown Service",
                "quantity": order.quantity,
                "link": order.link,
                "amount": order.amount,
                "status": order.status.value,
                "start_count": order.start_count,
                "remains": order.remains,
                "created_at": order.created_at.isoformat()
            })
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching orders: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch orders: {str(e)}"
        )

# ============ ORDER STATUS ============
@router.get("/status/{order_reference}", response_model=OrderStatusResponse)
async def get_order_status(
    order_reference: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get the current status of an order
    
    - **order_reference**: The unique order reference (e.g., ORD-ABC123)
    """
    try:
        # Find the order
        order = db.query(Order).filter(
            Order.order_reference == order_reference,
            Order.user_id == current_user.id
        ).first()
        
        if not order:
            raise HTTPException(
                status_code=404, 
                detail=f"Order {order_reference} not found"
            )
        
        # Check status from Peakerr if order is still processing
        if order.peakerr_order_id and order.status in [OrderStatus.PROCESSING, OrderStatus.PENDING]:
            try:
                logger.info(f"Checking status for order {order_reference} from Peakerr")
                status_data = await peakerr_service.check_status(order.peakerr_order_id)
                
                if status_data:
                    # Update local order with latest data
                    order.start_count = status_data.get("start_count", order.start_count)
                    order.remains = status_data.get("remains", order.remains)
                    
                    # Update status based on Peakerr response
                    peakerr_status = status_data.get("status", "").lower()
                    
                    if peakerr_status == "completed":
                        order.status = OrderStatus.COMPLETED
                        logger.info(f"Order {order_reference} marked as completed")
                    elif peakerr_status == "processing":
                        order.status = OrderStatus.PROCESSING
                    elif peakerr_status in ["cancelled", "canceled"]:
                        order.status = OrderStatus.CANCELLED
                        logger.info(f"Order {order_reference} marked as cancelled")
                    elif peakerr_status == "failed":
                        order.status = OrderStatus.FAILED
                        logger.info(f"Order {order_reference} marked as failed")
                    
                    db.commit()
                    
            except Exception as e:
                # If Peakerr check fails, just log and continue with current status
                logger.warning(f"Failed to check Peakerr status for {order_reference}: {str(e)}")
        
        # Return order status
        return {
            "order_reference": order.order_reference,
            "status": order.status.value,
            "start_count": order.start_count,
            "remains": order.remains
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting order status: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get order status: {str(e)}"
        )

# ============ ORDER DETAILS ============
@router.get("/details/{order_reference}", response_model=OrderResponse)
async def get_order_details(
    order_reference: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get detailed information about a specific order
    """
    try:
        # Find the order
        order = db.query(Order).filter(
            Order.order_reference == order_reference,
            Order.user_id == current_user.id
        ).first()
        
        if not order:
            raise HTTPException(
                status_code=404, 
                detail=f"Order {order_reference} not found"
            )
        
        # Get service details
        service = db.query(Service).filter(Service.id == order.service_id).first()
        
        return {
            "id": order.id,
            "order_reference": order.order_reference,
            "service_name": service.name if service else "Unknown Service",
            "quantity": order.quantity,
            "link": order.link,
            "amount": order.amount,
            "status": order.status.value,
            "start_count": order.start_count,
            "remains": order.remains,
            "created_at": order.created_at.isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting order details: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get order details: {str(e)}"
        )

# ============ CANCEL ORDER ============
@router.post("/{order_reference}/cancel")
async def cancel_order(
    order_reference: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Cancel a pending order (if not yet processed)
    """
    try:
        # Find the order
        order = db.query(Order).filter(
            Order.order_reference == order_reference,
            Order.user_id == current_user.id
        ).first()
        
        if not order:
            raise HTTPException(
                status_code=404, 
                detail=f"Order {order_reference} not found"
            )
        
        # Check if order can be cancelled
        if order.status not in [OrderStatus.PENDING, OrderStatus.PROCESSING]:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot cancel order with status: {order.status.value}"
            )
        
        # Check with Peakerr if order can be cancelled
        if order.peakerr_order_id:
            try:
                # Note: You may need to implement a cancellation endpoint in Peakerr service
                # For now, we'll just update locally
                logger.info(f"Attempting to cancel Peakerr order {order.peakerr_order_id}")
            except Exception as e:
                logger.warning(f"Could not cancel Peakerr order: {str(e)}")
        
        # Update order status
        order.status = OrderStatus.CANCELLED
        
        # Refund the amount to wallet
        wallet = db.query(Wallet).filter(Wallet.user_id == current_user.id).first()
        if wallet:
            wallet.balance += order.amount
            logger.info(f"Refunded ${order.amount} to user {current_user.id}")
        
        # Create refund transaction
        refund_transaction = Transaction(
            user_id=current_user.id,
            amount=order.amount,
            type=TransactionType.REFUND,
            status=TransactionStatus.SUCCESS,
            reference=f"REF-{order_reference}",
            description=f"Refund for cancelled order {order_reference}"
        )
        db.add(refund_transaction)
        
        db.commit()
        
        return {
            "success": True,
            "message": f"Order {order_reference} cancelled successfully",
            "refund_amount": order.amount
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error cancelling order: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to cancel order: {str(e)}"
        )

# ============ ORDER STATISTICS ============
@router.get("/stats/summary")
async def get_order_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get order statistics for the current user
    """
    try:
        # Get all orders for the user
        orders = db.query(Order).filter(Order.user_id == current_user.id).all()
        
        # Calculate statistics
        total_orders = len(orders)
        total_spent = sum(order.amount for order in orders)
        
        completed_orders = len([o for o in orders if o.status == OrderStatus.COMPLETED])
        pending_orders = len([o for o in orders if o.status == OrderStatus.PENDING])
        processing_orders = len([o for o in orders if o.status == OrderStatus.PROCESSING])
        failed_orders = len([o for o in orders if o.status == OrderStatus.FAILED])
        cancelled_orders = len([o for o in orders if o.status == OrderStatus.CANCELLED])
        
        # Get recent orders (last 7 days)
        from datetime import datetime, timedelta
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_orders = [o for o in orders if o.created_at >= seven_days_ago]
        recent_spent = sum(o.amount for o in recent_orders)
        
        return {
            "total_orders": total_orders,
            "total_spent": round(total_spent, 2),
            "completed_orders": completed_orders,
            "pending_orders": pending_orders,
            "processing_orders": processing_orders,
            "failed_orders": failed_orders,
            "cancelled_orders": cancelled_orders,
            "recent_orders_7d": len(recent_orders),
            "recent_spent_7d": round(recent_spent, 2),
            "success_rate": round((completed_orders / total_orders * 100) if total_orders > 0 else 0, 2)
        }
        
    except Exception as e:
        logger.error(f"Error getting order stats: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get order statistics: {str(e)}"
        )

# ============ ADMIN ENDPOINTS ============
@router.get("/admin/all")
async def get_all_orders_admin(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = 100,
    skip: int = 0
):
    """
    ADMIN ONLY: Get all orders from all users
    """
    # Check if user is admin
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    try:
        orders = db.query(Order).order_by(Order.created_at.desc()).limit(limit).offset(skip).all()
        
        result = []
        for order in orders:
            user = db.query(User).filter(User.id == order.user_id).first()
            service = db.query(Service).filter(Service.id == order.service_id).first()
            
            result.append({
                "id": order.id,
                "order_reference": order.order_reference,
                "user": {
                    "id": user.id if user else None,
                    "email": user.email if user else None,
                    "username": user.username if user else None
                },
                "service": {
                    "id": service.id if service else None,
                    "name": service.name if service else None
                },
                "quantity": order.quantity,
                "link": order.link,
                "amount": order.amount,
                "status": order.status.value,
                "peakerr_order_id": order.peakerr_order_id,
                "created_at": order.created_at.isoformat()
            })
        
        return result
        
    except Exception as e:
        logger.error(f"Error getting all orders: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get orders: {str(e)}"
        )