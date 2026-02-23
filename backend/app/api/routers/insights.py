from fastapi import APIRouter, HTTPException, status
from sqlmodel import select
from sqlalchemy.orm import selectinload
from typing import List

from app.api.deps import SessionDep, CurrentUser
from app.models.insight import AudioInsight, AudioInsightResponse, ActionItem
from app.models.recording import Recording

router = APIRouter()


@router.get("/recording/{recording_id}", response_model=AudioInsightResponse)
async def read_insight_by_recording(
    current_user: CurrentUser, recording_id: str, db: SessionDep
):
    """
    Get insights and action items for a given recording.
    """
    recording = await db.get(Recording, recording_id)
    if not recording:
        raise HTTPException(status_code=404, detail="Recording not found")
    if recording.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    # Fetch insight
    statement = select(AudioInsight).where(AudioInsight.recording_id == recording_id)
    result = await db.execute(statement)
    insight = result.scalar_one_or_none()

    if not insight:
        raise HTTPException(
            status_code=404, detail="Insight not found for this recording"
        )

    # Fetch action items
    action_items_stmt = select(ActionItem).where(
        ActionItem.recording_id == recording_id
    )
    action_items_result = await db.execute(action_items_stmt)
    action_items = action_items_result.scalars().all()

    # Manually construct response
    response_data = insight.model_dump()
    response_data["actionItems"] = [item.model_dump() for item in action_items]

    return AudioInsightResponse(**response_data)
