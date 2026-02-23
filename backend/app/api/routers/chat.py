from fastapi import APIRouter, HTTPException, status
from sqlmodel import select
from typing import List
from datetime import datetime, timezone
import os

from app.api.deps import SessionDep, CurrentUser
from app.models.chat import (
    ChatMessage,
    ChatMessageCreate,
    ChatMessageResponse,
    ChatRAGResponse,
)
from app.models.recording import Recording
from app.models.transcript import TranscriptSegment

from agno.agent import Agent
from agno.models.nvidia import Nvidia
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

# Setup NVIDIA NIM
nvidia_api_key = os.getenv("NVIDIA_API_KEY", "")


class RAGContext(BaseModel):
    """Context for RAG retrieval"""

    relevant_segments: List[dict] = Field(description="Relevant transcript segments")
    context_text: str = Field(description="Combined context text for AI")


class ChatAIResponse(BaseModel):
    """Structured AI response"""

    response: str = Field(description="AI response to user question")
    referenced_segments: List[int] = Field(
        description="Indices of referenced transcript segments"
    )


async def retrieve_relevant_context(
    db: SessionDep, recording_id: str, user_query: str
) -> RAGContext:
    """
    Retrieve relevant transcript segments for RAG.
    Uses simple keyword matching - can be enhanced with embeddings/vector search.
    """
    # Fetch all transcript segments for the recording
    statement = (
        select(TranscriptSegment)
        .where(TranscriptSegment.recording_id == recording_id)
        .order_by(TranscriptSegment.startTime)
    )

    result = await db.execute(statement)
    segments = result.scalars().all()

    if not segments:
        return RAGContext(relevant_segments=[], context_text="")

    # Simple RAG: include segments that contain keywords from the query
    # Convert query to lowercase keywords
    query_keywords = set(user_query.lower().split())
    # Remove common stop words
    stop_words = {
        "the",
        "a",
        "an",
        "is",
        "are",
        "was",
        "were",
        "be",
        "been",
        "being",
        "have",
        "has",
        "had",
        "do",
        "does",
        "did",
        "will",
        "would",
        "could",
        "should",
        "may",
        "might",
        "can",
        "about",
        "this",
        "that",
        "these",
        "those",
        "in",
        "on",
        "at",
        "to",
        "for",
        "of",
        "with",
        "by",
        "from",
        "up",
        "down",
        "what",
        "when",
        "where",
        "who",
        "why",
        "how",
        "it",
        "they",
        "them",
        "their",
        "there",
        "then",
        "than",
        "?",
        ".",
        ",",
        "!",
        "and",
        "or",
    }
    query_keywords = query_keywords - stop_words

    relevant_segments = []

    for segment in segments:
        segment_text_lower = segment.text.lower()
        # Check if any keyword appears in the segment
        if any(keyword in segment_text_lower for keyword in query_keywords):
            relevant_segments.append(
                {
                    "id": segment.id,
                    "speaker": segment.speaker,
                    "text": segment.text,
                    "startTime": segment.startTime,
                    "endTime": segment.endTime,
                }
            )

    # If no specific matches, include first few segments as general context
    if not relevant_segments and len(segments) > 0:
        for segment in segments[:5]:  # First 5 segments
            relevant_segments.append(
                {
                    "id": segment.id,
                    "speaker": segment.speaker,
                    "text": segment.text,
                    "startTime": segment.startTime,
                    "endTime": segment.endTime,
                }
            )

    # Build context text from relevant segments
    context_parts = []
    for seg in relevant_segments:
        timestamp = (
            f"[{int(seg['startTime'] // 60):02d}:{int(seg['startTime'] % 60):02d}]"
        )
        context_parts.append(f"{timestamp} {seg['speaker']}: {seg['text']}")

    context_text = "\n".join(context_parts)

    return RAGContext(relevant_segments=relevant_segments, context_text=context_text)


async def generate_ai_response(
    user_query: str, context_text: str, chat_history: List[ChatMessage]
) -> ChatAIResponse:
    """
    Generate AI response using Agno Agent with NVIDIA NIM.
    """
    # Build conversation history
    history_text = ""
    for msg in chat_history[-5:]:  # Last 5 messages for context
        sender = "User" if msg.sender == "user" else "Assistant"
        history_text += f"{sender}: {msg.text}\n"

    # Create system prompt with context
    system_prompt = f"""You are Voxa, an AI meeting assistant. You help users understand meeting recordings by answering questions based on the transcript.

Here are the relevant transcript segments for this question:

{context_text}

Instructions:
1. Answer based ONLY on the transcript segments provided above
2. Be concise and specific
3. Reference timestamps when possible (e.g., "at 01:23")
4. If the answer isn't in the transcript, say so honestly
5. If the user asks about action items, decisions, or specific topics, highlight them clearly"""

    # Create Agno Agent
    agent = Agent(
        model=Nvidia(
            id="mistralai/mistral-large-3-675b-instruct-2512",
            api_key=nvidia_api_key,
        ),
        instructions=system_prompt,
    )

    # Build the full prompt
    full_prompt = f"""Previous conversation:
{history_text}

User question: {user_query}

Provide a helpful response based on the transcript."""

    try:
        response = agent.run(full_prompt)
        ai_text = response.content

        # Extract referenced segments (simple heuristic - segments mentioned by timestamp)
        referenced_segments = []
        for word in ai_text.split():
            if "[" in word and ":" in word and "]" in word:
                # This looks like a timestamp reference
                try:
                    time_str = word.strip("[]")
                    minutes, seconds = map(int, time_str.split(":"))
                    total_seconds = minutes * 60 + seconds
                    # Find which segment contains this timestamp
                    # (This is a simplified approach)
                except:
                    pass

        return ChatAIResponse(response=ai_text, referenced_segments=referenced_segments)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI generation failed: {str(e)}",
        )


@router.get(
    "/recordings/{recording_id}/messages", response_model=List[ChatMessageResponse]
)
async def get_chat_messages(
    recording_id: str,
    current_user: CurrentUser,
    db: SessionDep,
):
    """
    Get all chat messages for a specific recording.
    """
    # Verify recording exists and belongs to user
    recording = await db.get(Recording, recording_id)
    if not recording or recording.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recording not found"
        )

    # Fetch messages
    statement = (
        select(ChatMessage)
        .where(ChatMessage.recording_id == recording_id)
        .order_by(ChatMessage.created_at)
    )

    result = await db.execute(statement)
    messages = result.scalars().all()

    return messages


@router.post(
    "/recordings/{recording_id}/messages",
    response_model=ChatRAGResponse,
    status_code=status.HTTP_201_CREATED,
)
async def send_chat_message(
    recording_id: str,
    message_in: ChatMessageCreate,
    current_user: CurrentUser,
    db: SessionDep,
):
    """
    Send a chat message and get AI response with RAG.
    """
    # Verify recording exists and belongs to user
    recording = await db.get(Recording, recording_id)
    if not recording or recording.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recording not found"
        )

    # Check if recording is completed
    if recording.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Recording is still processing. Chat will be available once analysis is complete.",
        )

    # Get existing chat history
    history_statement = (
        select(ChatMessage)
        .where(ChatMessage.recording_id == recording_id)
        .order_by(ChatMessage.created_at)
    )

    history_result = await db.execute(history_statement)
    chat_history = history_result.scalars().all()

    # Save user message
    user_message = ChatMessage(
        recording_id=recording_id,
        user_id=current_user.id,
        sender="user",
        text=message_in.text,
        created_at=datetime.now(timezone.utc).replace(tzinfo=None),
    )
    db.add(user_message)
    await db.flush()

    # Retrieve relevant context for RAG
    rag_context = await retrieve_relevant_context(db, recording_id, message_in.text)

    # Generate AI response
    ai_response = await generate_ai_response(
        user_query=message_in.text,
        context_text=rag_context.context_text,
        chat_history=list(chat_history),
    )

    # Save AI response
    ai_message = ChatMessage(
        recording_id=recording_id,
        user_id=current_user.id,
        sender="ai",
        text=ai_response.response,
        created_at=datetime.now(timezone.utc).replace(tzinfo=None),
    )
    db.add(ai_message)
    await db.commit()

    # Refresh both messages
    await db.refresh(user_message)
    await db.refresh(ai_message)

    return ChatRAGResponse(
        message=ChatMessageResponse.model_validate(ai_message),
        sources=rag_context.relevant_segments,
    )


@router.delete("/recordings/{recording_id}/messages")
async def clear_chat_history(
    recording_id: str,
    current_user: CurrentUser,
    db: SessionDep,
):
    """
    Clear all chat messages for a recording.
    """
    # Verify recording exists and belongs to user
    recording = await db.get(Recording, recording_id)
    if not recording or recording.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recording not found"
        )

    # Delete all messages for this recording
    delete_statement = select(ChatMessage).where(
        ChatMessage.recording_id == recording_id
    )
    result = await db.execute(delete_statement)
    messages = result.scalars().all()

    for msg in messages:
        await db.delete(msg)

    await db.commit()

    return {"message": "Chat history cleared successfully"}
