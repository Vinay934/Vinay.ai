from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Product
from app.schemas import ProductCreate, ProductOut, ProductUpdate
from app.security import require_admin

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("/", response_model=list[ProductOut])
def list_products(category: str | None = None, sweetener: str | None = None, featured: bool | None = None,
                  min_price: int | None = Query(default=None, ge=0), max_price: int | None = Query(default=None, ge=0),
                  q: str | None = None, db: Session = Depends(get_db)):
    query = select(Product).where(Product.active.is_(True))
    if category:
        query = query.where(Product.category == category)
    if sweetener:
        query = query.where(Product.sweetener == sweetener)
    if featured is not None:
        query = query.where(Product.featured.is_(featured))
    if q:
        query = query.where(Product.name.ilike(f"%{q.strip()}%"))
    products = list(db.scalars(query.order_by(Product.featured.desc(), Product.name)).all())
    if min_price is not None or max_price is not None:
        products = [p for p in products if any(
            (min_price is None or price >= min_price) and (max_price is None or price <= max_price)
            for price in p.variants.values()
        )]
    return products


@router.get("/{slug}", response_model=ProductOut)
def get_product(slug: str, db: Session = Depends(get_db)):
    product = db.scalar(select(Product).where(Product.slug == slug, Product.active.is_(True)))
    if not product:
        raise HTTPException(404, "Product not found")
    return product


@router.post("/", response_model=ProductOut, dependencies=[Depends(require_admin)], status_code=201)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    if db.scalar(select(Product).where(Product.slug == payload.slug)):
        raise HTTPException(409, "A product with this slug already exists")
    product = Product(**payload.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.patch("/{product_id}", response_model=ProductOut, dependencies=[Depends(require_admin)])
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(404, "Product not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", dependencies=[Depends(require_admin)], status_code=204)
def archive_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(404, "Product not found")
    product.active = False
    db.commit()

