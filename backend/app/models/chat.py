from sqlmodel import SQLModel, Field, Relationship
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import Column, Text


class ChatMessageBase(SQLModel):
    """Base chat message model"""

    recording_id: str = Field(foreign_key="recording.id", index=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    sender: str  # "user" or "ai"
    text: str
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )


class ChatMessage(ChatMessageBase, table=True):
    """Chat message database model"""

    id: Optional[int] = Field(default=None, primary_key=True)


class ChatMessageCreate(SQLModel):
    """Chat message creation request model"""

    text: str = Field(..., min_length=1, max_length=2000)


class ChatMessageResponse(ChatMessageBase):
    """Chat message response model"""

    id: int


class ChatSession(SQLModel):
    """Chat session with messages"""

    recording_id: str
    messages: List[ChatMessageResponse]


class ChatRAGResponse(SQLModel):
    """RAG chat response from AI"""

    message: ChatMessageResponse
    sources: List[dict] = []  # Source transcript segments used for RAG
