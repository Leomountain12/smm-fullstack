from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.database import get_db
from app.models import User, Wallet, Transaction, TransactionStatus, TransactionType
from app.schemas import WalletResponse, FundWalletRequest, WalletTransactionResponse
from app.routes.auth import get_current_user
from app.services.paystack import PaystackService

router = APIRouter()
paystack_service = PaystackService()

# This is the endpoint your frontend should call
@router.post("/fund", response_model=dict)
async def fund_wallet(
    request: FundWalletRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Initialize wallet funding with Paystack"""
    # Generate unique reference
    reference = f"FUND-{current_user.id}-{uuid.uuid4().hex[:8].upper()}"
    
    # Create transaction record
    transaction = Transaction(
        user_id=current_user.id,
        amount=request.amount,
        type=TransactionType.DEPOSIT,
        status=TransactionStatus.PENDING,
        reference=reference,
        description=f"Wallet funding - ${request.amount}",
        payment_method=request.payment_method
    )
    db.add(transaction)
    db.commit()
    
    # Initialize Paystack payment
    result = await paystack_service.initialize_transaction(
        email=current_user.email,
        amount=request.amount,
        reference=reference
    )
    
    if result.get("status"):
        return {
            "authorization_url": result["data"]["authorization_url"],
            "reference": reference,
            "amount": request.amount,
            "access_code": result["data"].get("access_code")
        }
    else:
        transaction.status = TransactionStatus.FAILED
        db.commit()
        raise HTTPException(
            status_code=400, 
            detail=f"Payment initialization failed: {result.get('message', 'Unknown error')}"
        )

@router.get("/balance", response_model=WalletResponse)
async def get_balance(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get current user's wallet balance"""
    wallet = db.query(Wallet).filter(Wallet.user_id == current_user.id).first()
    if not wallet:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return wallet

@router.get("/transactions", response_model=List[WalletTransactionResponse])
async def get_transactions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = 50,
    skip: int = 0
):
    """Get user's transaction history"""
    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id
    ).order_by(Transaction.created_at.desc()).limit(limit).offset(skip).all()
    
    return [
        {
            "id": t.id,
            "amount": t.amount,
            "type": t.type.value,
            "status": t.status.value,
            "reference": t.reference,
            "description": t.description,
            "created_at": t.created_at.isoformat()
        }
        for t in transactions
    ]

@router.post("/verify/{reference}")
async def verify_payment(
    reference: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Verify a payment transaction"""
    transaction = db.query(Transaction).filter(
        Transaction.reference == reference,
        Transaction.user_id == current_user.id
    ).first()
    
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    if transaction.status == TransactionStatus.SUCCESS:
        return {"status": "success", "message": "Payment already verified"}
    
    result = await paystack_service.verify_transaction(reference)
    
    if result.get("status") and result["data"]["status"] == "success":
        transaction.status = TransactionStatus.SUCCESS
        
        wallet = db.query(Wallet).filter(Wallet.user_id == current_user.id).first()
        if wallet:
            wallet.balance += transaction.amount
        
        db.commit()
        
        return {
            "status": "success",
            "message": "Payment verified successfully",
            "amount": transaction.amount,
            "balance": wallet.balance if wallet else 0
        }
    else:
        return {
            "status": "failed",
            "message": "Payment verification failed"
        }