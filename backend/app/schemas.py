from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class ProductBase(BaseModel):
    name: str = Field(min_length=2, max_length=180)
    slug: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=140)
    category: str
    description: str
    ingredients: list[str] = Field(default_factory=list)
    highlights: list[str] = Field(default_factory=list)
    sweetener: Literal["organic-jaggery", "date-sweetened", "classic"] = "classic"
    variants: dict[str, int] = Field(description="Pack sizes mapped to prices in INR, e.g. {'250g': 299}")
    image_url: str = ""
    image_gallery: list[str] = Field(default_factory=list)
    alt_text: str = ""
    shelf_life: str = "See product label"
    stock: int = Field(default=0, ge=0)
    featured: bool = False
    active: bool = True

    @field_validator("variants")
    @classmethod
    def validate_variants(cls, value):
        if not value or any(not isinstance(price, int) or price < 1 for price in value.values()):
            raise ValueError("Every pack size must have a positive whole-number INR price")
        return value

    @field_validator("image_gallery")
    @classmethod
    def limit_gallery(cls, value):
        if len(value) > 8:
            raise ValueError("A product gallery can contain at most 8 images")
        return value


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=180)
    category: str | None = None
    description: str | None = None
    ingredients: list[str] | None = None
    highlights: list[str] | None = None
    sweetener: Literal["organic-jaggery", "date-sweetened", "classic"] | None = None
    variants: dict[str, int] | None = None
    image_url: str | None = None
    image_gallery: list[str] | None = None
    alt_text: str | None = None
    shelf_life: str | None = None
    stock: int | None = Field(default=None, ge=0)
    featured: bool | None = None
    active: bool | None = None

    @field_validator("variants")
    @classmethod
    def validate_updated_variants(cls, value):
        if value is not None and (not value or any(not isinstance(price, int) or price < 1 for price in value.values())):
            raise ValueError("Every pack size must have a positive whole-number INR price")
        return value

    @field_validator("image_gallery")
    @classmethod
    def validate_updated_gallery(cls, value):
        if value is not None and len(value) > 8:
            raise ValueError("A product gallery can contain at most 8 images")
        return value


class ProductOut(ProductBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class CartLine(BaseModel):
    product_id: int
    variant: str
    quantity: int = Field(ge=1, le=50)


class CartQuote(BaseModel):
    items: list[CartLine]


class CustomerInfo(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    email: EmailStr
    phone: str = Field(min_length=8, max_length=24)
    address: str = Field(min_length=10, max_length=1000)


class OrderCreate(CustomerInfo):
    items: list[CartLine] = Field(min_length=1, max_length=40)


class OrderOut(BaseModel):
    id: int
    reference: str
    customer_name: str
    email: str
    phone: str
    address: str
    items: list
    total_paise: int
    status: str
    razorpay_order_id: str | None
    razorpay_payment_id: str | None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class InquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    phone: str = Field(min_length=8, max_length=24)
    email: EmailStr | None = None
    occasion: str
    quantity: int = Field(default=1, ge=1, le=10000)
    details: str = Field(default="", max_length=2000)
    items: list[dict] = Field(default_factory=list)


class InquiryOut(BaseModel):
    id: int
    name: str
    phone: str
    email: str | None
    occasion: str
    quantity: int
    details: str
    items: list
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class PaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

