import os
import sys
from dotenv import load_dotenv

load_dotenv()

# Add the current directory to path so Python can find the app module
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.models.service import Service

def check_services():
    """Check all services in database"""
    db = SessionLocal()
    
    try:
        # Count all services
        total = db.query(Service).count()
        print(f"\n📊 Total services in database: {total}")
        
        if total == 0:
            print("\n⚠️  No services found! Please run: python seed_services.py")
            return
        
        # Get all services
        services = db.query(Service).all()
        
        # Group by platform
        by_platform = {}
        for service in services:
            platform = service.platform or "Other"
            if platform not in by_platform:
                by_platform[platform] = []
            by_platform[platform].append(service)
        
        # Display services by platform
        print("\n📋 Services by Platform:\n")
        for platform, platform_services in by_platform.items():
            print(f"  🎯 {platform.upper()}:")
            for s in platform_services:
                status = "✅" if s.is_active else "❌"
                print(f"     {status} {s.name}")
                print(f"        - ID: {s.service_id}")
                print(f"        - Price: ${s.price}/unit")
                print(f"        - Quantity: {s.min_quantity} - {s.max_quantity}")
                print(f"        - Category: {s.category}")
                if s.description:
                    print(f"        - Description: {s.description[:80]}...")
                print()
        
        # Show first 5 services as example
        print("\n🔍 First 5 services (example):\n")
        for i, service in enumerate(services[:5]):
            print(f"  {i+1}. {service.name}")
            print(f"     Platform: {service.platform}")
            print(f"     Price: ${service.price}")
            print(f"     Service ID: {service.service_id}")
            print()
            
    except Exception as e:
        print(f"❌ Error checking services: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    print("=" * 60)
    print("🔍 CHECKING DATABASE SERVICES")
    print("=" * 60)
    check_services()