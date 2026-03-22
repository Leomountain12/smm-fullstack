import httpx
import hashlib
import hmac
from typing import Dict, Any, Optional
import logging
from app.config import settings

logger = logging.getLogger(__name__)

class PaystackService:
    def __init__(self):
        self.secret_key = settings.PAYSTACK_SECRET_KEY
        self.public_key = settings.PAYSTACK_PUBLIC_KEY
        self.base_url = "https://api.paystack.co"
    
    async def initialize_transaction(self, email: str, amount: float, reference: str) -> Dict[str, Any]:
        """Initialize a payment transaction"""
        headers = {
            "Authorization": f"Bearer {self.secret_key}",
            "Content-Type": "application/json"
        }
        
        data = {
            "email": email,
            "amount": int(amount * 100),  # Convert to kobo
            "reference": reference,
            "callback_url": settings.PAYSTACK_CALLBACK_URL
        }
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/transaction/initialize",
                    headers=headers,
                    json=data
                )
                
                if response.status_code == 200:
                    return response.json()
                else:
                    logger.error(f"Paystack initialization error: {response.status_code} - {response.text}")
                    return {"status": False, "message": f"HTTP {response.status_code}"}
        
        except Exception as e:
            logger.error(f"Paystack initialization exception: {str(e)}")
            return {"status": False, "message": str(e)}
    
    async def verify_transaction(self, reference: str) -> Dict[str, Any]:
        """Verify a payment transaction"""
        headers = {
            "Authorization": f"Bearer {self.secret_key}",
            "Content-Type": "application/json"
        }
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(
                    f"{self.base_url}/transaction/verify/{reference}",
                    headers=headers
                )
                
                if response.status_code == 200:
                    return response.json()
                else:
                    logger.error(f"Paystack verification error: {response.status_code} - {response.text}")
                    return {"status": False, "message": f"HTTP {response.status_code}"}
        
        except Exception as e:
            logger.error(f"Paystack verification exception: {str(e)}")
            return {"status": False, "message": str(e)}
    
    def verify_webhook_signature(self, payload: bytes, signature: str) -> bool:
        """Verify Paystack webhook signature"""
        try:
            expected_signature = hmac.new(
                self.secret_key.encode('utf-8'),
                payload,
                hashlib.sha512
            ).hexdigest()
            
            return hmac.compare_digest(expected_signature, signature)
        except Exception as e:
            logger.error(f"Signature verification error: {str(e)}")
            return False