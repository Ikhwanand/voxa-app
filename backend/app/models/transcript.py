from sqlmodel import SQLModel, Field
from typing import Optional


class TranscriptSegmentBase(SQLModel):
    speaker: str
    text: str
    startTime: float
    endTime: float
    recording_id: str = Field(foreign_key="recording.id", index=True)


class TranscriptSegment(TranscriptSegmentBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)


class TranscriptSegmentResponse(TranscriptSegmentBase):
    id: int
