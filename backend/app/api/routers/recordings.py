from fastapi import APIRouter, HTTPException, status
from sqlmodel import select
from sqlalchemy import text
from typing import List

from app.api.deps import SessionDep, CurrentUser
from app.models.recording import Recording, RecordingCreate, RecordingResponse
from app.models.transcript import TranscriptSegment, TranscriptSegmentResponse

router = APIRouter()


@router.get("/", response_model=List[RecordingResponse])
async def read_recordings(
    current_user: CurrentUser, db: SessionDep, skip: int = 0, limit: int = 100
):
    """
    Retrieve recordings for the current user.
    """
    statement = (
        select(Recording)
        .where(Recording.user_id == current_user.id)
        .offset(skip)
        .limit(limit)
    )
    recordings = await db.execute(statement)
    return recordings.scalars().all()


@router.post("/", response_model=RecordingResponse, status_code=status.HTTP_201_CREATED)
async def create_recording(
    current_user: CurrentUser, recording_in: RecordingCreate, db: SessionDep
):
    """
    Create a new recording.
    """
    recording = Recording.model_validate(
        recording_in, update={"user_id": current_user.id}
    )
    db.add(recording)
    await db.commit()
    await db.refresh(recording)
    return recording


@router.get("/{recording_id}", response_model=RecordingResponse)
async def read_recording(current_user: CurrentUser, recording_id: str, db: SessionDep):
    """
    Get recording by ID.
    """
    recording = await db.get(Recording, recording_id)
    if not recording:
        raise HTTPException(status_code=404, detail="Recording not found")
    if recording.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return recording


@router.get(
    "/{recording_id}/transcript", response_model=List[TranscriptSegmentResponse]
)
async def read_transcript(current_user: CurrentUser, recording_id: str, db: SessionDep):
    """
    Get transcript segments for a recording.
    """
    recording = await db.get(Recording, recording_id)
    if not recording:
        raise HTTPException(status_code=404, detail="Recording not found")
    if recording.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    statement = (
        select(TranscriptSegment)
        .where(TranscriptSegment.recording_id == recording_id)
        .order_by(TranscriptSegment.startTime)
    )
    result = await db.execute(statement)
    segments = result.scalars().all()

    return segments


@router.delete("/{recording_id}")
async def delete_recording(
    current_user: CurrentUser, recording_id: str, db: SessionDep
):
    """
    Delete a recording and all related data (cascade via raw SQL).
    """
    recording = await db.get(Recording, recording_id)
    if not recording:
        raise HTTPException(status_code=404, detail="Recording not found")
    if recording.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    # Use raw SQL to delete all child records first
    await db.execute(
        text("DELETE FROM actionitem WHERE recording_id = :rid"), {"rid": recording_id}
    )
    await db.execute(
        text("DELETE FROM audioinsight WHERE recording_id = :rid"),
        {"rid": recording_id},
    )
    await db.execute(
        text("DELETE FROM chatmessage WHERE recording_id = :rid"), {"rid": recording_id}
    )
    await db.execute(
        text("DELETE FROM transcriptsegment WHERE recording_id = :rid"),
        {"rid": recording_id},
    )
    await db.execute(
        text("DELETE FROM recording WHERE id = :rid"), {"rid": recording_id}
    )

    await db.commit()
    return {"message": "Recording deleted successfully"}
