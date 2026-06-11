"""
Exam mode API endpoints — full DB-backed exam sessions.
"""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from loguru import logger
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import Essay, ExamSession as ExamSessionDB, get_session
from app.models import ExamDraftRequest, ExamStartRequest, ExamSubmitRequest
from app.services.gemini_service import GeminiService

router = APIRouter()
gemini_service = GeminiService()


@router.post("/start")
async def start_exam(
    request: ExamStartRequest,
    db: AsyncSession = Depends(get_session),
    user_id: str = "demo_user",
):
    """Start exam mode with timer."""
    start_time = datetime.now(timezone.utc)
    end_time = start_time + timedelta(minutes=request.duration_minutes)
    exam_id = f"exam_{start_time.timestamp()}"

    exam = ExamSessionDB(
        id=exam_id,
        user_id=user_id,
        subject=request.subject,
        start_time=start_time,
        end_time=end_time,
        duration_minutes=request.duration_minutes,
        status="active",
    )
    db.add(exam)
    await db.flush()

    logger.info(f"Exam started: {exam_id} for user {user_id}")

    # Provide a fallback topic if the frontend needs one
    fallback_topics = [
        'Какую роль играют книги в формировании личности человека?',
        'Что такое истинная дружба и как её отличить от мнимой?',
        'Почему важно сохранять память о прошлом?',
        'Как природа влияет на духовный мир человека?',
        'В чём заключается ответственность человека за свои поступки?',
    ]
    import random
    topic = getattr(exam, 'topic', None) or random.choice(fallback_topics)

    return {
        "exam_id": exam_id,
        "start_time": start_time.isoformat(),
        "end_time": end_time.isoformat(),
        "duration_minutes": request.duration_minutes,
        "subject": request.subject,
        "topic": topic,
    }


@router.get("/{exam_id}/status")
async def get_exam_status(
    exam_id: str,
    db: AsyncSession = Depends(get_session),
):
    """Get exam status and time remaining."""
    result = await db.execute(select(ExamSessionDB).where(ExamSessionDB.id == exam_id))
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    now = datetime.now(timezone.utc)
    remaining = (exam.end_time - now).total_seconds() if exam.end_time else exam.duration_minutes * 60

    if remaining <= 0 and exam.status == "active":
        exam.status = "expired"
        await db.flush()
        remaining = 0

    return {
        "exam_id": exam_id,
        "status": exam.status,
        "time_remaining_seconds": int(max(0, remaining)),
        "subject": exam.subject,
    }


@router.post("/{exam_id}/save")
async def save_exam_draft(
    exam_id: str,
    request: ExamDraftRequest,
    db: AsyncSession = Depends(get_session),
):
    """Auto-save exam essay draft."""
    result = await db.execute(select(ExamSessionDB).where(ExamSessionDB.id == exam_id))
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    if exam.status != "active":
        raise HTTPException(status_code=400, detail="Exam is not active")

    exam.text = request.text
    await db.flush()
    return {"saved": True, "text_length": len(request.text)}


@router.post("/submit")
async def submit_exam(
    request: ExamSubmitRequest,
    db: AsyncSession = Depends(get_session),
):
    """Submit exam essay and get instant check."""
    result = await db.execute(select(ExamSessionDB).where(ExamSessionDB.id == request.exam_id))
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    if exam.status != "active":
        raise HTTPException(status_code=400, detail="Exam already submitted or expired")

    exam.status = "completed"
    exam.text = request.text
    exam.end_time = datetime.now(timezone.utc)
    time_taken = (exam.end_time - exam.start_time).total_seconds()
    await db.flush()

    try:
        check_result = await gemini_service.check_essay(
            text=request.text,
            subject=exam.subject or "russian",
            essay_type="exam",
            topic=getattr(exam, 'topic', '') or "",
        )

        result_dict = check_result.model_dump() if hasattr(check_result, "model_dump") else check_result
        essay = Essay(
            user_id=exam.user_id,
            subject=exam.subject,
            essay_type="exam",
            text=request.text,
            result=result_dict,
            score=result_dict.get("total_score", 0),
            max_score=result_dict.get("max_score", 22),
            is_exam=True,
            exam_id=exam.id,
        )
        db.add(essay)
        exam.result = result_dict
        await db.flush()

        logger.info(
            f"Exam completed: {exam.id}, score={result_dict.get('total_score', 0)}/{result_dict.get('max_score', 22)}, "
            f"time={time_taken:.0f}s"
        )
        return {
            "exam_id": request.exam_id,
            "status": "completed",
            "result": result_dict,
            "time_taken_seconds": int(time_taken),
            "essay_id": essay.id,
        }
    except Exception as error:
        logger.error(f"Exam check failed: {error}")
        raise HTTPException(status_code=503, detail=str(error))


@router.get("/history")
async def get_exam_history(
    user_id: str = "demo_user",
    limit: int = 20,
    db: AsyncSession = Depends(get_session),
):
    """Get user's exam history."""
    result = await db.execute(
        select(ExamSessionDB)
        .where(ExamSessionDB.user_id == user_id)
        .order_by(ExamSessionDB.created_at.desc())
        .limit(limit)
    )
    exams = result.scalars().all()

    history = []
    for exam in exams:
        history.append(
            {
                "exam_id": exam.id,
                "subject": exam.subject,
                "topic": exam.topic,
                "status": exam.status,
                "start_time": exam.start_time.isoformat() if exam.start_time else None,
                "end_time": exam.end_time.isoformat() if exam.end_time else None,
                "score": exam.result.get("total_score") if exam.result else None,
                "max_score": exam.result.get("max_score") if exam.result else 22,
            }
        )

    return {"exams": history, "total": len(history)}
