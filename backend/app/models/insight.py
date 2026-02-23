from sqlmodel import SQLModel, Field
from typing import Optional, List
from sqlalchemy import Column
from sqlalchemy.dialects.postgresql import JSONB


class ActionItemBase(SQLModel):
    task: str
    assignee: str
    dueDate: Optional[str] = None
    completed: bool = Field(default=False)
    recording_id: str = Field(foreign_key="recording.id")


class ActionItem(ActionItemBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)


class ActionItemResponse(ActionItemBase):
    id: int


class AudioInsightBase(SQLModel):
    summary: str
    tags: List[str] = Field(default=[], sa_column=Column(JSONB))
    recording_id: str = Field(foreign_key="recording.id", unique=True)


class AudioInsight(AudioInsightBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)


class AudioInsightResponse(AudioInsightBase):
    id: int
    actionItems: List[ActionItemResponse] = []
