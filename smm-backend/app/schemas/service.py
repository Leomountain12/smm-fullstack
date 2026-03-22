from pydantic import BaseModel
from typing import Optional

class ServiceResponse(BaseModel):
    id: int
    service_id: str
    name: str
    category: Optional[str] = None
    price: float
    min_quantity: int
    max_quantity: int
    description: Optional[str] = None
    platform: Optional[str] = None
    
    class Config:
        from_attributes = True