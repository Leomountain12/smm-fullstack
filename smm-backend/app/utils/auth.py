# from datetime import datetime, timedelta
# from typing import Optional, Dict, Any
# from jose import JWTError, jwt
# from passlib.context import CryptContext
# import secrets
# import string
# import hashlib
# import hmac
# from app.config import settings

# pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# def verify_password(plain_password: str, hashed_password: str) -> bool:
#     """Verify a plain password against a hashed password"""
#     return pwd_context.verify(plain_password, hashed_password)

# def get_password_hash(password: str) -> str:
#     """Hash a password using bcrypt"""
#     return pwd_context.hash(password)

# def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
#     """Create a JWT access token"""
#     to_encode = data.copy()
    
#     if expires_delta:
#         expire = datetime.utcnow() + expires_delta
#     else:
#         expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
#     to_encode.update({"exp": expire, "iat": datetime.utcnow()})
#     encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
#     return encoded_jwt

# def decode_token(token: str) -> Optional[Dict[str, Any]]:
#     """Decode and verify a JWT token"""
#     try:
#         payload = jwt.decode(
#             token, 
#             settings.SECRET_KEY, 
#             algorithms=[settings.ALGORITHM],
#             options={"verify_exp": True}
#         )
#         return payload
#     except JWTError as e:
#         print(f"Token decode error: {str(e)}")
#         return None

# def generate_random_password(length: int = 12) -> str:
#     """Generate a random secure password"""
#     alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
#     password = ''.join(secrets.choice(alphabet) for i in range(length))
#     return password

# def generate_api_key() -> str:
#     """Generate a random API key"""
#     return secrets.token_urlsafe(32)

# def hash_api_key(api_key: str) -> str:
#     """Hash an API key for storage"""
#     return hashlib.sha256(api_key.encode()).hexdigest()

# def verify_signature(payload: bytes, signature: str, secret: str) -> bool:
#     """Verify HMAC signature"""
#     expected_signature = hmac.new(
#         secret.encode('utf-8'),
#         payload,
#         hashlib.sha512
#     ).hexdigest()
    
#     return hmac.compare_digest(expected_signature, signature)

# def is_token_expired(token: str) -> bool:
#     """Check if a JWT token is expired"""
#     payload = decode_token(token)
#     if not payload:
#         return True
    
#     exp = payload.get("exp")
#     if not exp:
#         return True
    
#     return datetime.utcnow() > datetime.utcfromtimestamp(exp)

# def refresh_access_token(refresh_token: str) -> Optional[str]:
#     """Create a new access token from a refresh token"""
#     payload = decode_token(refresh_token)
#     if not payload:
#         return None
    
#     exp = payload.get("exp")
#     if exp and datetime.utcnow() > datetime.utcfromtimestamp(exp):
#         return None
    
#     user_id = payload.get("sub")
#     if not user_id:
#         return None
    
#     return create_access_token({"sub": user_id})

# def mask_email(email: str) -> str:
#     """Mask email for display (e.g., u***r@example.com)"""
#     if not email or "@" not in email:
#         return email
    
#     local, domain = email.split("@")
#     if len(local) <= 2:
#         masked_local = local[0] + "*" * (len(local) - 1)
#     else:
#         masked_local = local[0] + "*" * (len(local) - 2) + local[-1]
    
#     return f"{masked_local}@{domain}"

# def validate_password_strength(password: str) -> Dict[str, Any]:
#     """Validate password strength"""
#     score = 0
#     feedback = []
    
#     if len(password) >= 8:
#         score += 1
#     else:
#         feedback.append("Password should be at least 8 characters")
    
#     if any(c.isupper() for c in password):
#         score += 1
#     else:
#         feedback.append("Include at least one uppercase letter")
    
#     if any(c.islower() for c in password):
#         score += 1
#     else:
#         feedback.append("Include at least one lowercase letter")
    
#     if any(c.isdigit() for c in password):
#         score += 1
#     else:
#         feedback.append("Include at least one number")
    
#     if any(c in "!@#$%^&*" for c in password):
#         score += 1
#     else:
#         feedback.append("Include at least one special character (!@#$%^&*)")
    
#     strength = "weak"
#     if score >= 4:
#         strength = "strong"
#     elif score >= 3:
#         strength = "medium"
#     elif score >= 2:
#         strength = "weak"
#     else:
#         strength = "very weak"
    
#     return {
#         "valid": score >= 3,
#         "score": score,
#         "strength": strength,
#         "feedback": feedback
#     }
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from jose import JWTError, jwt
from passlib.context import CryptContext
import secrets
import string
import hashlib
import hmac
from app.config import settings

# Configure bcrypt with truncation for long passwords
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
    bcrypt__truncate_error=False  # This will truncate long passwords to 72 bytes
)

def truncate_password(password: str) -> str:
    """Truncate password to 72 bytes for bcrypt compatibility"""
    # bcrypt has a 72-byte limit, so we hash long passwords first
    if len(password.encode('utf-8')) > 72:
        # For passwords longer than 72 bytes, hash them first
        return hashlib.sha256(password.encode()).hexdigest()
    return password

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain password against a hashed password"""
    # Truncate long password before verification
    truncated_password = truncate_password(plain_password)
    return pwd_context.verify(truncated_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash a password using bcrypt with truncation for long passwords"""
    # Truncate long password before hashing
    truncated_password = truncate_password(password)
    return pwd_context.hash(truncated_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire, "iat": datetime.utcnow()})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_token(token: str) -> Optional[Dict[str, Any]]:
    """Decode and verify a JWT token"""
    try:
        payload = jwt.decode(
            token, 
            settings.SECRET_KEY, 
            algorithms=[settings.ALGORITHM],
            options={"verify_exp": True}
        )
        return payload
    except JWTError as e:
        print(f"Token decode error: {str(e)}")
        return None

def generate_random_password(length: int = 12) -> str:
    """Generate a random secure password"""
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    password = ''.join(secrets.choice(alphabet) for i in range(length))
    return password

def generate_api_key() -> str:
    """Generate a random API key"""
    return secrets.token_urlsafe(32)

def hash_api_key(api_key: str) -> str:
    """Hash an API key for storage"""
    return hashlib.sha256(api_key.encode()).hexdigest()

def verify_signature(payload: bytes, signature: str, secret: str) -> bool:
    """Verify HMAC signature"""
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        payload,
        hashlib.sha512
    ).hexdigest()
    
    return hmac.compare_digest(expected_signature, signature)

def is_token_expired(token: str) -> bool:
    """Check if a JWT token is expired"""
    payload = decode_token(token)
    if not payload:
        return True
    
    exp = payload.get("exp")
    if not exp:
        return True
    
    return datetime.utcnow() > datetime.utcfromtimestamp(exp)

def refresh_access_token(refresh_token: str) -> Optional[str]:
    """Create a new access token from a refresh token"""
    payload = decode_token(refresh_token)
    if not payload:
        return None
    
    exp = payload.get("exp")
    if exp and datetime.utcnow() > datetime.utcfromtimestamp(exp):
        return None
    
    user_id = payload.get("sub")
    if not user_id:
        return None
    
    return create_access_token({"sub": user_id})

def mask_email(email: str) -> str:
    """Mask email for display (e.g., u***r@example.com)"""
    if not email or "@" not in email:
        return email
    
    local, domain = email.split("@")
    if len(local) <= 2:
        masked_local = local[0] + "*" * (len(local) - 1)
    else:
        masked_local = local[0] + "*" * (len(local) - 2) + local[-1]
    
    return f"{masked_local}@{domain}"

def validate_password_strength(password: str) -> Dict[str, Any]:
    """Validate password strength"""
    score = 0
    feedback = []
    
    if len(password) >= 8:
        score += 1
    else:
        feedback.append("Password should be at least 8 characters")
    
    if any(c.isupper() for c in password):
        score += 1
    else:
        feedback.append("Include at least one uppercase letter")
    
    if any(c.islower() for c in password):
        score += 1
    else:
        feedback.append("Include at least one lowercase letter")
    
    if any(c.isdigit() for c in password):
        score += 1
    else:
        feedback.append("Include at least one number")
    
    if any(c in "!@#$%^&*" for c in password):
        score += 1
    else:
        feedback.append("Include at least one special character (!@#$%^&*)")
    
    strength = "weak"
    if score >= 4:
        strength = "strong"
    elif score >= 3:
        strength = "medium"
    elif score >= 2:
        strength = "weak"
    else:
        strength = "very weak"
    
    return {
        "valid": score >= 3,
        "score": score,
        "strength": strength,
        "feedback": feedback
    }