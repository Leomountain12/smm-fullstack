import os
import sys
from dotenv import load_dotenv

load_dotenv()

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app.models.service import Service

# Sample services - Likes, Views, Followers for all platforms
services = [
    # ========== INSTAGRAM SERVICES ==========
    {
        "service_id": "ig_followers_1",
        "name": "Instagram Followers",
        "category": "Followers",
        "price": 0.50,
        "min_quantity": 100,
        "max_quantity": 10000,
        "description": "Get real Instagram followers. High quality, non-drop followers with fast delivery.",
        "platform": "instagram",
        "is_active": True
    },
    {
        "service_id": "ig_likes_1",
        "name": "Instagram Likes",
        "category": "Likes",
        "price": 0.10,
        "min_quantity": 50,
        "max_quantity": 5000,
        "description": "Boost your Instagram posts with high-quality likes. Instant delivery, high retention.",
        "platform": "instagram",
        "is_active": True
    },
    {
        "service_id": "ig_views_1",
        "name": "Instagram Views",
        "category": "Views",
        "price": 0.05,
        "min_quantity": 100,
        "max_quantity": 50000,
        "description": "Increase Instagram video views. High retention, instant delivery.",
        "platform": "instagram",
        "is_active": True
    },
    {
        "service_id": "ig_comments_1",
        "name": "Instagram Comments",
        "category": "Comments",
        "price": 0.20,
        "min_quantity": 10,
        "max_quantity": 1000,
        "description": "Get custom comments on Instagram posts. Choose from emoji or text comments.",
        "platform": "instagram",
        "is_active": True
    },
    
    # ========== YOUTUBE SERVICES ==========
    {
        "service_id": "yt_subscribers_1",
        "name": "YouTube Subscribers",
        "category": "Subscribers",
        "price": 1.00,
        "min_quantity": 50,
        "max_quantity": 10000,
        "description": "Get real YouTube subscribers. High retention, non-drop subscribers.",
        "platform": "youtube",
        "is_active": True
    },
    {
        "service_id": "yt_views_1",
        "name": "YouTube Views",
        "category": "Views",
        "price": 0.80,
        "min_quantity": 100,
        "max_quantity": 50000,
        "description": "Boost YouTube video views. High retention views that count towards monetization.",
        "platform": "youtube",
        "is_active": True
    },
    {
        "service_id": "yt_likes_1",
        "name": "YouTube Likes",
        "category": "Likes",
        "price": 0.15,
        "min_quantity": 50,
        "max_quantity": 5000,
        "description": "Increase YouTube video likes. Improve engagement on your content.",
        "platform": "youtube",
        "is_active": True
    },
    
    # ========== TIKTOK SERVICES ==========
    {
        "service_id": "tt_followers_1",
        "name": "TikTok Followers",
        "category": "Followers",
        "price": 0.70,
        "min_quantity": 100,
        "max_quantity": 10000,
        "description": "Get real TikTok followers. Grow your TikTok presence fast.",
        "platform": "tiktok",
        "is_active": True
    },
    {
        "service_id": "tt_likes_1",
        "name": "TikTok Likes",
        "category": "Likes",
        "price": 0.12,
        "min_quantity": 100,
        "max_quantity": 10000,
        "description": "Boost TikTok video likes. Increase engagement on your TikToks.",
        "platform": "tiktok",
        "is_active": True
    },
    {
        "service_id": "tt_views_1",
        "name": "TikTok Views",
        "category": "Views",
        "price": 0.08,
        "min_quantity": 500,
        "max_quantity": 50000,
        "description": "Increase TikTok video views. Get your content seen by more people.",
        "platform": "tiktok",
        "is_active": True
    },
    
    # ========== TWITTER/X SERVICES ==========
    {
        "service_id": "tw_followers_1",
        "name": "Twitter Followers",
        "category": "Followers",
        "price": 0.60,
        "min_quantity": 50,
        "max_quantity": 10000,
        "description": "Get real Twitter/X followers. Grow your audience on X.",
        "platform": "twitter",
        "is_active": True
    },
    {
        "service_id": "tw_likes_1",
        "name": "Twitter Likes",
        "category": "Likes",
        "price": 0.10,
        "min_quantity": 50,
        "max_quantity": 5000,
        "description": "Boost Twitter/X post likes. Increase engagement on your tweets.",
        "platform": "twitter",
        "is_active": True
    },
    {
        "service_id": "tw_retweets_1",
        "name": "Twitter Retweets",
        "category": "Retweets",
        "price": 0.25,
        "min_quantity": 20,
        "max_quantity": 2000,
        "description": "Get Twitter/X retweets. Amplify your reach.",
        "platform": "twitter",
        "is_active": True
    },
    
    # ========== FACEBOOK SERVICES ==========
    {
        "service_id": "fb_followers_1",
        "name": "Facebook Followers",
        "category": "Followers",
        "price": 0.45,
        "min_quantity": 100,
        "max_quantity": 5000,
        "description": "Get Facebook profile/page followers. Grow your Facebook presence.",
        "platform": "facebook",
        "is_active": True
    },
    {
        "service_id": "fb_likes_1",
        "name": "Facebook Likes",
        "category": "Likes",
        "price": 0.08,
        "min_quantity": 50,
        "max_quantity": 5000,
        "description": "Boost Facebook post likes. Increase engagement on your content.",
        "platform": "facebook",
        "is_active": True
    },
    {
        "service_id": "fb_page_likes_1",
        "name": "Facebook Page Likes",
        "category": "Page Likes",
        "price": 0.40,
        "min_quantity": 100,
        "max_quantity": 5000,
        "description": "Get Facebook page likes. Build your business presence.",
        "platform": "facebook",
        "is_active": True
    }
]

def seed_services():
    db = SessionLocal()
    
    try:
        # Clear existing services (optional - comment out if you want to keep)
        db.query(Service).delete()
        
        # Add all services
        for service_data in services:
            service = Service(**service_data)
            db.add(service)
        
        db.commit()
        print(f"✅ Successfully added {len(services)} services to database!")
        print("\n📋 Services added:")
        
        # Group by platform for better display
        by_platform = {}
        for s in services:
            platform = s['platform']
            if platform not in by_platform:
                by_platform[platform] = []
            by_platform[platform].append(s)
        
        for platform, platform_services in by_platform.items():
            print(f"\n  {platform.upper()}:")
            for s in platform_services:
                print(f"    - {s['name']} (${s['price']}/unit, {s['min_quantity']}-{s['max_quantity']} qty)")
            
    except Exception as e:
        print(f"❌ Error seeding services: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("=" * 60)
    print("🎯 Seeding Social Media Services Database")
    print("=" * 60)
    seed_services()