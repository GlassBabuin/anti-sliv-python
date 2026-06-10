"""
Chat API endpoint for AI tutor (Socratic method).
"""

from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from loguru import logger
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import ChatRequest, ChatMessage as ChatMessageModel
from app.services.gemini_service import GeminiService
from app.db.database import get_session, Essay, ChatMessage

router = APIRouter()
gemini_service = GeminiService()


@router.post("/ask")
async def chat_ask(
    request: ChatRequest,
    db: AsyncSession = Depends(get_session),
    user_id: str = "demo_user",
):
    """
    Ask AI tutor a question about your essay.
    
    Uses Socratic method — guides student to answer,
    does not give direct answers.
    """
    try:
        context = {}
        essay_text = ""

        if request.context_essay_id:
            # Fetch essay result from DB for context
            essay_result = await db.execute(
                select(Essay).where(Essay.id == request.context_essay_id)
            )
            essay = essay_result.scalar_one_or_none()
            if essay:
                essay_text = essay.text
                context = essay.result or {}

                # Save user message to DB
                user_msg = ChatMessage(
                    user_id=user_id,
                    essay_id=request.context_essay_id,
                    role="user",
                    content=request.question,
                )
                db.add(user_msg)
                await db.flush()

        answer = await gemini_service.chat_ask(
            question=request.question,
            context=context,
        )

        # Save assistant message to DB
        if request.context_essay_id:
            assistant_msg = ChatMessage(
                user_id=user_id,
                essay_id=request.context_essay_id,
                role="assistant",
                content=answer,
            )
            db.add(assistant_msg)
            await db.flush()

        return {
            "answer": answer,
            "context_essay_id": request.context_essay_id,
            "essay_text_preview": essay_text[:200] if essay_text else "",
        }

    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=503, detail="AI tutor недоступен")


@router.get("/history")
async def get_chat_history(
    essay_id: str | None = None,
    user_id: str = "demo_user",
    limit: int = 50,
    db: AsyncSession = Depends(get_session),
):
    """Get chat message history."""
    query = select(ChatMessage).where(ChatMessage.user_id == user_id)
    if essay_id:
        query = query.where(ChatMessage.essay_id == essay_id)

    query = query.order_by(ChatMessage.created_at.desc()).limit(limit)
    result = await db.execute(query)
    messages = result.scalars().all()

    history = []
    for msg in reversed(messages):
        history.append({
            "id": msg.id,
            "role": msg.role,
            "content": msg.content,
            "essay_id": msg.essay_id,
            "created_at": msg.created_at.isoformat() if msg.created_at else None,
        })

    return {"messages": history, "total": len(history)}
