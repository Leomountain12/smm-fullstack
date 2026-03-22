from pydantic import BaseModel, Field, HttpUrl
from typing import Optional

class CreateOrderRequest(BaseModel):
    service_id: str = Field(..., description="Service ID from Peakerr")
    quantity: int = Field(..., gt=0, description="Quantity to order")
    link: str = Field(..., description="Target URL for the service")

class OrderResponse(BaseModel):
    id: int
    order_reference: str
    service_name: str
    quantity: int
    link: str
    amount: float
    status: str
    start_count: Optional[int] = None
    remains: Optional[int] = None
    created_at: str
    
    class Config:
        from_attributes = True

class OrderStatusResponse(BaseModel):
    order_reference: str
    status: str
    start_count: Optional[int] = None
    remains: Optional[int] = None