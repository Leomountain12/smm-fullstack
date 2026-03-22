from pydantic import BaseModel, Field
from typing import Optional

class WalletResponse(BaseModel):
    id: int
    user_id: int
    balance: float
    
    class Config:
        from_attributes = True

class FundWalletRequest(BaseModel):
    amount: float = Field(..., gt=0, description="Amount to fund")
    payment_method: str = Field("paystack", description="Payment method")

class WalletTransactionResponse(BaseModel):
    id: int
    amount: float
    type: str
    status: str
    reference: str
    description: Optional[str] = None
    created_at: str
    
    class Config:
        from_attributes = True