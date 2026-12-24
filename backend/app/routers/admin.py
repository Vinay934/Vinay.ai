from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import Inquiry, Order
from app.schemas import TokenOut
from app.security import authenticate, create_access_token, require_admin

router = APIRouter(prefix="/api/auth", tags=["admin"])


@router.post("/token", response_model=TokenOut)
def login(form: OAuth2PasswordRequestForm = Depends()):
    if not authenticate(form.username, form.password):
        raise HTTPException(status_code=401, detail="Incorrect username or password", headers={"WWW-Authenticate": "Bearer"})
    return {"access_token": create_access_token(form.username), "token_type": "bearer"}


admin_router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@admin_router.get("/summary")
def dashboard_summary(db: Session = Depends(get_db)):
    return {"orders": len(db.scalars(select(Order)).all()),
            "new_inquiries": len(db.scalars(select(Inquiry).where(Inquiry.status == "new")).all()),
            "pending_orders": len(db.scalars(select(Order).where(Order.status == "pending")).all())}


@admin_router.post("/images")
async def upload_image(file: UploadFile = File(...)):
    allowed = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
    if file.content_type not in allowed:
        raise HTTPException(415, "Upload a JPG, PNG, or WebP image")
    content = await file.read()
    if not content or len(content) > 8 * 1024 * 1024:
        raise HTTPException(413, "Image must be between 1 byte and 8 MB")
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{allowed[file.content_type]}"
    (upload_dir / filename).write_bytes(content)
    return {"url": f"/uploads/{filename}"}

