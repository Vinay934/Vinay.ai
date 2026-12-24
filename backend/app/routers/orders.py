import hashlib
import hmac
import secrets

import razorpay
from fastapi import APIRouter, Depends, Header, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import Order, Product
from app.schemas import OrderCreate, OrderOut, PaymentVerification
from app.security import require_admin

router = APIRouter(prefix="/api/orders", tags=["orders"])


def build_order(db: Session, payload: OrderCreate) -> tuple[Order, list[tuple[Product, int]]]:
    items = []
    total_inr = 0
    inventory = []
    for line in payload.items:
        product = db.get(Product, line.product_id)
        if not product or not product.active:
            raise HTTPException(404, "One of the selected products is unavailable")
        if line.variant not in product.variants:
            raise HTTPException(400, f"Invalid pack size for {product.name}")
        if line.quantity > product.stock:
            raise HTTPException(409, f"Only {product.stock} units remain for {product.name}")
        unit = int(product.variants[line.variant])
        total_inr += unit * line.quantity
        items.append({"product_id": product.id, "name": product.name, "slug": product.slug,
                      "variant": line.variant, "quantity": line.quantity, "unit_price_inr": unit})
        inventory.append((product, line.quantity))
    order = Order(reference=f"VKR-{secrets.token_hex(16).upper()}", customer_name=payload.name,
                  email=str(payload.email), phone=payload.phone, address=payload.address,
                  items=items, total_paise=total_inr * 100, status="pending")
    db.add(order)
    db.flush()
    return order, inventory


@router.post("/", response_model=OrderOut, status_code=201)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    order, _ = build_order(db, payload)
    db.commit()
    db.refresh(order)
    return order


@router.post("/{reference}/razorpay")
def create_razorpay_order(reference: str, db: Session = Depends(get_db)):
    if not settings.razorpay_key_id or not settings.razorpay_key_secret:
        raise HTTPException(503, "Online payments are not configured. Please use WhatsApp ordering.")
    order = db.scalar(select(Order).where(Order.reference == reference))
    if not order:
        raise HTTPException(404, "Order not found")
    client = razorpay.Client(auth=(settings.razorpay_key_id, settings.razorpay_key_secret))
    payment = client.order.create({"amount": order.total_paise, "currency": "INR", "receipt": order.reference})
    order.razorpay_order_id = payment["id"]
    db.commit()
    return {"key_id": settings.razorpay_key_id, "razorpay_order_id": payment["id"],
            "amount": order.total_paise, "currency": "INR", "order_id": order.id, "name": order.customer_name}


@router.post("/{reference}/verify")
def verify_payment(reference: str, data: PaymentVerification, db: Session = Depends(get_db)):
    order = db.scalar(select(Order).where(Order.reference == reference))
    if not order or not order.razorpay_order_id or data.get("razorpay_order_id") != order.razorpay_order_id:
        raise HTTPException(404, "Payment order not found")
    body = f"{data.get('razorpay_order_id')}|{data.get('razorpay_payment_id')}".encode()
    expected = hmac.new(settings.razorpay_key_secret.encode(), body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, data.get("razorpay_signature", "")):
        raise HTTPException(400, "Payment signature verification failed")
    order.razorpay_payment_id = data.razorpay_payment_id
    if order.status != "paid":
        for item in order.items:
            product = db.get(Product, item["product_id"])
            if product:
                product.stock = max(0, product.stock - item["quantity"])
        order.status = "paid"
    db.commit()
    return {"status": "paid", "reference": order.reference}


@router.post("/webhook")
async def razorpay_webhook(request: Request, db: Session = Depends(get_db),
                           signature: str | None = Header(default=None, alias="X-Razorpay-Signature")):
    raw = await request.body()
    if not settings.razorpay_webhook_secret:
        raise HTTPException(503, "Payment webhook is not configured")
    expected = hmac.new(settings.razorpay_webhook_secret.encode(), raw, hashlib.sha256).hexdigest()
    if not signature or not hmac.compare_digest(expected, signature):
        raise HTTPException(400, "Invalid webhook signature")
    payload = await request.json()
    if payload.get("event") == "payment.captured":
        entity = payload.get("payload", {}).get("payment", {}).get("entity", {})
        razorpay_order_id = entity.get("order_id")
        order = db.scalar(select(Order).where(Order.razorpay_order_id == razorpay_order_id))
        if order:
            if order.status != "paid":
                for item in order.items:
                    product = db.get(Product, item["product_id"])
                    if product:
                        product.stock = max(0, product.stock - item["quantity"])
                order.status = "paid"
            order.razorpay_payment_id = entity.get("id")
            db.commit()
    return {"received": True}


@router.get("/", response_model=list[OrderOut], dependencies=[Depends(require_admin)])
def list_orders(db: Session = Depends(get_db)):
    return db.scalars(select(Order).order_by(Order.created_at.desc())).all()


@router.patch("/{order_id}/status", dependencies=[Depends(require_admin)])
def update_order_status(order_id: int, status: str, db: Session = Depends(get_db)):
    if status not in {"pending", "paid", "processing", "shipped", "cancelled"}:
        raise HTTPException(400, "Unsupported order status")
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(404, "Order not found")
    order.status = status
    db.commit()
    return {"id": order.id, "status": order.status}

