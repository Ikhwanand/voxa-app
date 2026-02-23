from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from sqlmodel import select
from typing import List
import os
import io
import subprocess
import riva.client
import imageio_ffmpeg

from app.api.deps import SessionDep, CurrentUser
from app.models.recording import Recording
from app.models.transcript import TranscriptSegment
from app.models.insight import (
    AudioInsight,
    ActionItem,
    AudioInsightResponse,
    ActionItemResponse,
)

from agno.agent import Agent
from agno.models.nvidia import Nvidia
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

# Setup Nvidia Riva Client
nvidia_api_key = os.getenv("NVIDIA_API_KEY", "")
nvidia_whisper_api_key = os.getenv("NVIDIA_WHISPER_API_KEY", "")
metadata = [
    ("function-id", "b702f636-f60c-4a3d-a6f4-f3568c13bd7d"),
    ("authorization", f"Bearer {nvidia_whisper_api_key}"),
]
auth = riva.client.Auth(
    use_ssl=True, uri="grpc.nvcf.nvidia.com:443", metadata_args=metadata
)
asr_service = riva.client.ASRService(auth)


@router.post("/transcribe")
async def transcribe_audio(
    current_user: CurrentUser,
    db: SessionDep,
    recording_id: str = Form(...),
    file: UploadFile = File(...),
):
    """
    Transcribe uploaded audio file using Whisper and store it in TranscriptSegments.
    """
    recording = await db.get(Recording, recording_id)
    if not recording or recording.user_id != current_user.id:
        raise HTTPException(
            status_code=404, detail="Recording not found or not owned by user."
        )

    # Check if we support this file type
    if not file.filename.endswith((".wav", ".mp3", ".m4a", ".ogg", ".webm", ".flac")):
        raise HTTPException(status_code=400, detail="Unsupported audio format")

    try:
        # Read file content for API request
        file_content = await file.read()

        # NEW: Convert audio to WAV (16kHz, Mono, 16-bit PCM) for stable Riva transcription
        try:
            ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
            process = subprocess.Popen(
                [
                    ffmpeg_exe,
                    "-i",
                    "pipe:0",
                    "-f",
                    "wav",
                    "-acodec",
                    "pcm_s16le",
                    "-ac",
                    "1",
                    "-ar",
                    "16000",
                    "pipe:1",
                ],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
            )
            stdout, stderr = process.communicate(input=file_content)

            if process.returncode != 0:
                print(f"FFmpeg conversion failed: {stderr.decode()}")
                final_audio_content = file_content
            else:
                final_audio_content = stdout
        except Exception as conv_err:
            print(f"Audio conversion failed, falling back to original: {conv_err}")
            final_audio_content = file_content

        # Riva gRPC API configuration
        # For Riva Whisper, LINEAR_PCM is the most compatible with 16kHz Mono
        config = riva.client.RecognitionConfig(
            encoding=riva.client.AudioEncoding.LINEAR_PCM,
            sample_rate_hertz=16000,
            language_code="en-US",
            max_alternatives=1,
            enable_automatic_punctuation=True,
            enable_word_time_offsets=True,
            audio_channel_count=1,
        )

        transcript_response = asr_service.offline_recognize(final_audio_content, config)

        if not transcript_response.results:
            # Fallback if segments are not provided
            segment = TranscriptSegment(
                recording_id=recording_id,
                text="[No speech detected]",
                startTime=0.0,
                endTime=recording.duration or 0.0,
                speaker="Speaker 1",
            )
            db.add(segment)
        else:
            # Create TranscriptSegments
            for res in transcript_response.results:
                if len(res.alternatives) == 0:
                    continue
                alt = res.alternatives[0]
                text = alt.transcript
                words = alt.words

                if words:
                    start_ms = getattr(words[0], "start_time", 0.0)
                    end_ms = getattr(words[-1], "end_time", 0.0)
                    start_sec = (
                        float(start_ms) / 1000.0 if start_ms > 1000 else float(start_ms)
                    )
                    end_sec = float(end_ms) / 1000.0 if end_ms > 1000 else float(end_ms)
                else:
                    start_sec = 0.0
                    end_sec = 0.0

                segment = TranscriptSegment(
                    recording_id=recording_id,
                    text=text.strip(),
                    startTime=start_sec,
                    endTime=end_sec,
                    speaker="Speaker 1",
                )
                db.add(segment)

        recording.status = "completed"
        db.add(recording)
        await db.commit()

        return {"message": "Transcription successful"}
    except Exception as e:
        recording.status = "failed"
        db.add(recording)
        await db.commit()
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")


class InsightExtractionStructure(BaseModel):
    summary: str = Field(description="A brief summary of the transcript")
    tags: List[str] = Field(description="Array of 3-5 tags relevant to the topic")
    action_items: List[dict] = Field(
        description="List of tasks. Each must have 'task' and 'assignee'."
    )


@router.post("/insights/{recording_id}", response_model=AudioInsightResponse)
async def generate_insights(
    recording_id: str,
    current_user: CurrentUser,
    db: SessionDep,
):
    """
    Generate Summary, Tags, and Action Items from transcript using Agno Agent.
    """
    recording = await db.get(Recording, recording_id)
    if not recording or recording.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Recording not found")

    # Fetch transcript
    statement = select(TranscriptSegment).where(
        TranscriptSegment.recording_id == recording_id
    )
    result = await db.execute(statement)
    segments = result.scalars().all()

    if not segments:
        raise HTTPException(
            status_code=400,
            detail="No transcript found for this recording. Please transcribe first.",
        )

    full_text = " ".join([s.text for s in segments])

    try:
        # We will use Agno Agent to generate structured output via NVIDIA NIM
        agent = Agent(
            model=Nvidia(
                id="mistralai/mistral-large-3-675b-instruct-2512",
                api_key=nvidia_api_key,
            ),
            instructions="You are a brilliant meeting assistant that takes meeting transcripts and extracts concise summaries, tags, and action items.",
            output_schema=InsightExtractionStructure,
        )

        response = agent.run(
            f"Please extract insights from the following transcript:\n\n{full_text}"
        )
        insights_data: InsightExtractionStructure = response.content

        # Save to DB
        insight = AudioInsight(
            summary=insights_data.summary,
            tags=insights_data.tags,
            recording_id=recording_id,
        )
        db.add(insight)

        saved_action_items = []
        for task in insights_data.action_items:
            action_item = ActionItem(
                task=task.get("task", "Unknown Task"),
                assignee=task.get("assignee", "Unassigned"),
                recording_id=recording_id,
            )
            db.add(action_item)
            saved_action_items.append(action_item)

        await db.commit()
        await db.refresh(insight)

        # Form the response
        res = AudioInsightResponse(
            id=insight.id,
            summary=insight.summary,
            tags=insight.tags,
            recording_id=insight.recording_id,
            actionItems=[
                ActionItemResponse(
                    id=a.id,
                    task=a.task,
                    assignee=a.assignee,
                    dueDate=a.dueDate,
                    completed=a.completed,
                    recording_id=a.recording_id,
                )
                for a in saved_action_items
            ],
        )
        return res

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Insight generation failed: {str(e)}"
        )
