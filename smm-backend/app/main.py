from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
import uvicorn
from dotenv import load_dotenv
import os

load_dotenv()

from app.database import engine, Base
from app.routes import auth, orders, services, wallet, webhook
from app.middleware import (
    AuthMiddleware, 
    RateLimitMiddleware, 
    LoggingMiddleware,
    CORSMiddlewareConfig
)

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SMM Reseller Platform API",
    description="Social Media Marketing Reseller Platform",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# Add CORS middleware
cors_config = CORSMiddlewareConfig.get_cors_config()
app.add_middleware(CORSMiddleware, **cors_config)

# Add trusted host middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*"]  # Configure properly in production
)

# Add logging middleware
app.add_middleware(LoggingMiddleware)

# Add rate limiting middleware (100 requests per minute)
app.add_middleware(RateLimitMiddleware, calls=100, period=60)

# Add authentication middleware
app.add_middleware(AuthMiddleware)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(orders.router, prefix="/api/orders", tags=["Orders"])
app.include_router(services.router, prefix="/api/services", tags=["Services"])
app.include_router(wallet.router, prefix="/api/wallet", tags=["Wallet"])
app.include_router(webhook.router, prefix="/api/webhook", tags=["Webhook"])

@app.get("/")
async def root():
    return {
        "message": "SMM Reseller Platform API",
        "status": "running",
        "version": "1.0.0",
        "docs": "/api/docs"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "timestamp": datetime.utcnow().isoformat()
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)