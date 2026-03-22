import httpx
from typing import Dict, Any, Optional
import logging
from app.config import settings

logger = logging.getLogger(__name__)

class PeakerrService:
    def __init__(self):
        self.api_url = settings.PEAKERR_API_URL
        self.api_key = settings.PEAKERR_API_KEY
    
    async def get_services(self) -> list:
        """Fetch available services from Peakerr"""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.api_url,
                    data={
                        "key": self.api_key,
                        "action": "services"
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list):
                        return data
                    elif isinstance(data, dict) and data.get("services"):
                        return data["services"]
                    else:
                        logger.error(f"Unexpected response format: {data}")
                        return []
                else:
                    logger.error(f"Peakerr API error: {response.status_code} - {response.text}")
                    return []
        
        except httpx.TimeoutException:
            logger.error("Peakerr API timeout")
            return []
        except Exception as e:
            logger.error(f"Peakerr API error: {str(e)}")
            return []
    
    async def create_order(self, service_id: str, quantity: int, link: str) -> Dict[str, Any]:
        """Create an order on Peakerr"""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.api_url,
                    data={
                        "key": self.api_key,
                        "action": "add",
                        "service": service_id,
                        "quantity": quantity,
                        "link": link
                    }
                )
                
                if response.status_code == 200:
                    return response.json()
                else:
                    logger.error(f"Peakerr create order error: {response.status_code} - {response.text}")
                    return {"error": f"HTTP {response.status_code}: {response.text}"}
        
        except Exception as e:
            logger.error(f"Peakerr create order exception: {str(e)}")
            return {"error": str(e)}
    
    async def check_status(self, order_id: str) -> Dict[str, Any]:
        """Check order status from Peakerr"""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.api_url,
                    data={
                        "key": self.api_key,
                        "action": "status",
                        "order": order_id
                    }
                )
                
                if response.status_code == 200:
                    return response.json()
                else:
                    logger.error(f"Peakerr status check error: {response.status_code} - {response.text}")
                    return {}
        
        except Exception as e:
            logger.error(f"Peakerr status check exception: {str(e)}")
            return {}