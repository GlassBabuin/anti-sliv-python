"""
Exam mode API endpoints — full DB-backed exam sessions.
"""

from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException, Depends
from loguru import logger
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import ExamStartRequest, ExamSubmitRequest
from app.services.gemini_service import GeminiService
from app.db.database import get_session, ExamSession as ExamSessionDB, Essay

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

    return {
        "exam_id": exam_id,
        "start_time": start_time.isoformat(),
        "end_time": end_time.isoformat(),
        "duration_minutes": request.duration_minutes,
        "subject": request.subject,
    }


@router.get("/{exam_id}/status")
async def get_exam_status(
    exam_id: str,
    db: AsyncSession = Depends(get_session),
):
    """Get exam status and time remaining."""
    result = await db.execute(
        select(ExamSessionDB).where(ExamSessionDB.id == exam_id)
    )
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")

    now = datetime.now(timezone.utc)
    if exam.end_time:
        remaining = (exam.end_time - now).total_seconds()
    else:
        remaining = exam.duration_minutes * 60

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
    text: str = "",
    db: AsyncSession = Depends(get_session),
):
    """Auto-save exam essay draft."""
    result = await db.execute(
        select(ExamSessionDB).where(ExamSessionDB.id == exam_id)
    )
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    if exam.status != "active":
        raise HTTPException(status_code=400, detail="Exam is not active")

    exam.text = text
    await db.flush()

    return {"saved": True, "text_length": len(text)}


@router.post("/submit")
async def submit_exam(
    request: ExamSubmitRequest,
    db: AsyncSession = Depends(get_session),
):
    """Submit exam essay and get instant check."""
    result = await db.execute(
        select(ExamSessionDB).where(ExamSessionDB.id == request.exam_id)
    )
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    if exam.status != "active":
        raise HTTPException(status_code=400, detail="Exam already submitted or expired")

    # Mark as completed
    exam.status = "completed"
    exam.text = request.text
    exam.end_time = datetime.now(timezone.utc)
    time_taken = (exam.end_time - exam.start_time).total_seconds()
    await db.flush()

    # Check essay
    try:
        check_result = await gemini_service.check_essay(
            text=request.text,
            subject=exam.subject,
        )

        # Save as exam essay
        essay = Essay(
            user_id=exam.user_id,
            subject=exam.subject,
            essay_type="exam",
            text=request.text,
            result=check_result.model_dump(),
            score=check_result.total_score,
            max_score=check_result.max_score,
            is_exam=True,
            exam_id=exam.id,
        )
        db.add(essay)
        exam.result = check_result.model_dump()
        await db.flush()

        logger.info(
            f"Exam completed: {exam.id}, score={check_result.total_score}/{check_result.max_score}, "
            f"time={time_taken:.0f}s"
        )

        return {
            "exam_id": request.exam_id,
            "status": "completed",
            "result": check_result.model_dump(),
            "time_taken_seconds": int(time_taken),
            "essay_id": essay.id,
        }
    except Exception as e:
        logger.error(f"Exam check failed: {e}")
        raise HTTPException(status_code=503, detail=str(e))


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
        history.append({
            "exam_id": exam.id,
            "subject": exam.subject,
            "topic": exam.topic,
            "status": exam.status,
            "start_time": exam.start_time.isoformat() if exam.start_time else None,
            "end_time": exam.end_time.isoformat() if exam.end_time else None,
            "score": exam.result.get("total_score") if exam.result else None,
            "max_score": exam.result.get("max_score") if exam.result else 22,
        })

    return {"exams": history, "total": len(history)}
