from fastapi import Request, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.base import BaseHTTPMiddleware
from typing import Optional, List, Dict, Any
import time
import logging
from jose import jwt  # Changed from 'import jwt' to 'from jose import jwt'

from app.config import settings
from app.utils.auth import decode_token
from app.database import get_db
from app.models import User

logger = logging.getLogger(__name__)

class AuthMiddleware(BaseHTTPMiddleware):
    """Authentication middleware for protecting routes"""
    
    PUBLIC_PATHS = [
        "/",
        "/health",
        "/api/docs",
        "/api/redoc",
        "/api/auth/register",
        "/api/auth/login",
        "/api/webhook/paystack",
        "/openapi.json"
    ]
    
    ADMIN_PATHS = [
        "/api/services/refresh",
        "/api/orders/admin",
        "/api/admin"
    ]
    
    async def dispatch(self, request: Request, call_next):
        """Process the request with authentication"""
        path = request.url.path
        
        # Check if path is public
        is_public = any(path.startswith(public_path) for public_path in self.PUBLIC_PATHS)
        
        # Check if path requires admin
        requires_admin = any(path.startswith(admin_path) for admin_path in self.ADMIN_PATHS)
        
        # Add request start time
        request.state.start_time = time.time()
        
        # For public paths, skip authentication
        if is_public:
            response = await call_next(request)
            return response
        
        # For protected paths, check authentication
        auth_header = request.headers.get("Authorization")
        
        if not auth_header:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Not authenticated",
                headers={"WWW-Authenticate": "Bearer"}
            )
        
        # Extract token
        try:
            scheme, token = auth_header.split()
            if scheme.lower() != "bearer":
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid authentication scheme"
                )
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authorization header"
            )
        
        # Verify token using decode_token from utils
        payload = decode_token(token)
        
        if not payload:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token"
            )
        
        # Get user ID from token
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload"
            )
        
        # Store user info in request state
        request.state.user_id = int(user_id)
        request.state.token_payload = payload
        
        # Check admin access if required
        if requires_admin:
            db = next(get_db())
            user = db.query(User).filter(User.id == int(user_id)).first()
            
            if not user or not user.is_admin:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Admin access required"
                )
            
            request.state.is_admin = True
        else:
            request.state.is_admin = False
        
        # Process the request
        response = await call_next(request)
        
        # Add performance headers
        process_time = time.time() - request.state.start_time
        response.headers["X-Process-Time"] = str(process_time)
        
        return response


class JWTAuth(HTTPBearer):
    """JWT Authentication class for dependency injection"""
    
    async def __call__(self, request: Request) -> Optional[HTTPAuthorizationCredentials]:
        credentials = await super().__call__(request)
        
        if not credentials:
            return None
        
        if credentials.scheme != "Bearer":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication scheme"
            )
        
        payload = decode_token(credentials.credentials)
        
        if not payload:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token"
            )
        
        request.state.token_payload = payload
        
        return credentials


class RoleMiddleware:
    """Role-based access control middleware"""
    
    def __init__(self, required_roles: List[str]):
        self.required_roles = set(required_roles)
    
    async def __call__(self, request: Request, call_next):
        user_id = getattr(request.state, "user_id", None)
        
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Not authenticated"
            )
        
        db = next(get_db())
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found"
            )
        
        user_roles = set()
        if user.is_admin:
            user_roles.add("admin")
        if user.is_active:
            user_roles.add("user")
        
        if not self.required_roles.intersection(user_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Required roles: {', '.join(self.required_roles)}"
            )
        
        return await call_next(request)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Rate limiting middleware"""
    
    def __init__(self, app, calls: int = 100, period: int = 60):
        super().__init__(app)
        self.calls = calls
        self.period = period
        self.requests: Dict[str, List[float]] = {}
    
    async def dispatch(self, request: Request, call_next):
        client_id = request.client.host if request.client else "unknown"
        
        now = time.time()
        if client_id in self.requests:
            self.requests[client_id] = [
                req_time for req_time in self.requests[client_id]
                if now - req_time < self.period
            ]
        
        if client_id in self.requests and len(self.requests[client_id]) >= self.calls:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Rate limit exceeded. Maximum {self.calls} requests per {self.period} seconds."
            )
        
        if client_id not in self.requests:
            self.requests[client_id] = []
        
        self.requests[client_id].append(now)
        
        response = await call_next(request)
        
        response.headers["X-RateLimit-Limit"] = str(self.calls)
        response.headers["X-RateLimit-Remaining"] = str(
            self.calls - len(self.requests.get(client_id, []))
        )
        response.headers["X-RateLimit-Reset"] = str(int(now + self.period))
        
        return response


class LoggingMiddleware(BaseHTTPMiddleware):
    """Request/Response logging middleware"""
    
    async def dispatch(self, request: Request, call_next):
        logger.info(f"Request: {request.method} {request.url.path}")
        
        response = await call_next(request)
        
        logger.info(f"Response: {response.status_code} for {request.method} {request.url.path}")
        
        return response


class CORSMiddlewareConfig:
    """CORS middleware configuration helper"""
    
    @staticmethod
    def get_cors_config() -> Dict[str, Any]:
        return {
            "allow_origins": [
                "http://localhost:3000",
                "http://localhost:5173",
                "http://127.0.0.1:3000",
                "http://127.0.0.1:5173",
                settings.FRONTEND_URL
            ],
            "allow_credentials": True,
            "allow_methods": ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
            "allow_headers": [
                "Authorization",
                "Content-Type",
                "Accept",
                "Origin",
                "X-Requested-With",
                "X-API-Key"
            ],
            "expose_headers": ["X-Process-Time", "X-RateLimit-Limit", "X-RateLimit-Remaining"],
            "max_age": 3600
        }