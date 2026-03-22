from fastapi import APIRouter, Request, HTTPException, BackgroundTasks, Depends
from sqlalchemy.orm import Session
import json
import logging

from app.database import get_db
from app.models import Transaction, TransactionStatus, Wallet
from app.services.paystack import PaystackService

router = APIRouter()
paystack_service = PaystackService()
logger = logging.getLogger(__name__)

@router.post("/paystack")
async def paystack_webhook(
    request: Request, 
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Handle Paystack webhook for payment notifications"""
    # Get the request body
    body = await request.body()
    
    # Get the signature from headers
    signature = request.headers.get("x-paystack-signature")
    
    if not signature:
        logger.warning("Webhook received without signature")
        raise HTTPException(status_code=400, detail="No signature found")
    
    # Verify signature
    if not paystack_service.verify_webhook_signature(body, signature):
        logger.warning("Webhook received with invalid signature")
        raise HTTPException(status_code=401, detail="Invalid signature")
    
    # Parse the payload
    try:
        payload = json.loads(body)
    except json.JSONDecodeError:
        logger.error("Invalid JSON payload")
        raise HTTPException(status_code=400, detail="Invalid payload")
    
    # Process in background to avoid timeout
    background_tasks.add_task(process_payment_webhook, payload, db)
    
    return {"status": "received"}

async def process_payment_webhook(payload: dict, db: Session):
    """Process payment webhook in background"""
    event = payload.get("event")
    data = payload.get("data", {})
    
    logger.info(f"Processing webhook event: {event}")
    
    if event == "charge.success":
        reference = data.get("reference")
        
        # Find transaction
        transaction = db.query(Transaction).filter(Transaction.reference == reference).first()
        
        if transaction and transaction.status == TransactionStatus.PENDING:
            # Update transaction status
            transaction.status = TransactionStatus.SUCCESS
            transaction.meta_data = json.dumps(data)
            
            # Update wallet balance
            wallet = db.query(Wallet).filter(Wallet.user_id == transaction.user_id).first()
            if wallet:
                wallet.balance += transaction.amount
                logger.info(f"Wallet {wallet.id} updated. New balance: {wallet.balance}")
            
            db.commit()
            logger.info(f"Transaction {reference} processed successfully")
        
        elif transaction and transaction.status == TransactionStatus.SUCCESS:
            logger.info(f"Transaction {reference} already processed")
        
        else:
            logger.warning(f"Transaction {reference} not found or invalid status")
    
    elif event in ["charge.failed", "charge.dispute.create"]:
        reference = data.get("reference")
        transaction = db.query(Transaction).filter(Transaction.reference == reference).first()
        
        if transaction and transaction.status == TransactionStatus.PENDING:
            transaction.status = TransactionStatus.FAILED
            transaction.meta_data = json.dumps(data)
            db.commit()
            logger.info(f"Transaction {reference} marked as failed")
    
    else:
        logger.info(f"Unhandled event type: {event}")