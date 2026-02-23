from sqlmodel import SQLModel, Field, Relationship
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import Column
from sqlalchemy.dialects.postgresql import JSONB


class RecordingBase(SQLModel):
    title: str
    date: str
    duration: int
    status: str = Field(default="processing")  # processing, completed, failed
    participants: List[str] = Field(default=[], sa_column=Column(JSONB))
    audioUrl: Optional[str] = None


class Recording(RecordingBase, table=True):
    id: str = Field(primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )


class RecordingCreate(RecordingBase):
    id: str


class RecordingResponse(RecordingBase):
    id: str
    user_id: int
    created_at: datetime
