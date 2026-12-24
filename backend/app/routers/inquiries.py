from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Inquiry
from app.schemas import InquiryCreate, InquiryOut
from app.security import require_admin

router = APIRouter(prefix="/api/inquiries", tags=["inquiries"])


@router.post("/", response_model=InquiryOut, status_code=201)
def create_inquiry(payload: InquiryCreate, db: Session = Depends(get_db)):
    inquiry = Inquiry(**payload.model_dump())
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry


@router.get("/", response_model=list[InquiryOut], dependencies=[Depends(require_admin)])
def list_inquiries(db: Session = Depends(get_db)):
    return db.scalars(select(Inquiry).order_by(Inquiry.created_at.desc())).all()

