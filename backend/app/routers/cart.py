from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Product
from app.schemas import CartQuote

router = APIRouter(prefix="/api/cart", tags=["cart"])


@router.post("/quote")
def quote_cart(payload: CartQuote, db: Session = Depends(get_db)):
    lines = []
    total = 0
    for line in payload.items:
        product = db.get(Product, line.product_id)
        if not product or not product.active:
            raise HTTPException(404, f"Product {line.product_id} is unavailable")
        if line.variant not in product.variants:
            raise HTTPException(400, f"Invalid pack size for {product.name}")
        if line.quantity > product.stock:
            raise HTTPException(409, f"Only {product.stock} units remain for {product.name}")
        unit_price = int(product.variants[line.variant])
        line_total = unit_price * line.quantity
        total += line_total
        lines.append({"product_id": product.id, "name": product.name, "slug": product.slug,
                      "variant": line.variant, "quantity": line.quantity,
                      "unit_price_inr": unit_price, "line_total_inr": line_total})
    return {"items": lines, "total_inr": total, "currency": "INR"}

