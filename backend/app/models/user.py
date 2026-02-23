from sqlmodel import SQLModel, Field
from pydantic import EmailStr
from datetime import datetime, timezone
from typing import Optional


# Shareable base model containing properties common to both creation and reading
class UserBase(SQLModel):
    name: str = Field(index=True)
    email: EmailStr = Field(unique=True, index=True)
    avatarUrl: Optional[str] = None
    gender: Optional[str] = None


# Properties received on user creation
class UserCreate(UserBase):
    password: str


class UserUpdate(SQLModel):
    name: Optional[str] = None
    avatarUrl: Optional[str] = None


# Database model
class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    is_active: bool = Field(default=True)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )


# Properties to return safely
class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
