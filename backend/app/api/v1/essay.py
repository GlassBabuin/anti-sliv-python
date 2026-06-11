"""
Essay checking API endpoints — full implementation with OCR, diff, anti-cheat.
"""

import time
import hashlib
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from loguru import logger
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import CheckEssayRequest, EssayResult, DiffRequest
from app.services.gemini_service import GeminiService
from app.services.diff_service import DiffService
from app.services.anti_cheat_service import get_anti_cheat_service
from app.services.ocr_service import get_ocr_service
from app.services.achievement_service import AchievementService
from app.services.scoring_service import calculate_level
from app.db.database import get_session, Essay, User, DailyProgress

router = APIRouter()
gemini_service = GeminiService()
diff_service = DiffService()
anti_cheat_service = get_anti_cheat_service()
ocr_service = get_ocr_service()


@router.post("/check", response_model=EssayResult)
async def check_essay(
    request: CheckEssayRequest,
    db: AsyncSession = Depends(get_session),
    user_id: str = "demo_user",
):
    """Check an essay against FIPI criteria."""
    start_time = time.time()

    try:
        result = await gemini_service.check_essay(
            text=request.text,
            subject=request.subject,
        )

        elapsed = time.time() - start_time
        logger.info(f"Essay checked in {elapsed:.2f}s — score: {result.total_score}/{result.max_score}")

        # Anti-cheat analysis
        anti_cheat = anti_cheat_service.analyze_text(request.text)
        anti_cheat_risk = anti_cheat.overall_risk

        # Save essay to DB
        essay = Essay(
            user_id=user_id,
            subject=request.subject,
            essay_type=request.essay_type,
            text=request.text,
            result=result.model_dump() if hasattr(result, 'model_dump') else result,
            score=result.total_score if hasattr(result, 'total_score') else result.get("total_score", 0),
            max_score=result.max_score if hasattr(result, 'max_score') else result.get("max_score", 22),
            anti_cheat_risk=anti_cheat_risk,
        )
        db.add(essay)
        await db.flush()

        # Update daily progress
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        daily = await db.execute(
            select(DailyProgress).where(
                DailyProgress.user_id == user_id, DailyProgress.date == today
            )
        )
        daily_progress = daily.scalar_one_or_none()

        score_val = result.total_score if hasattr(result, 'total_score') else result.get("total_score", 0)
        criteria_raw = result.criteria if hasattr(result, 'criteria') else result.get("criteria", [])
        # Normalize criteria to plain dicts (Pydantic models or dicts)
        criteria_list = [
            c.model_dump() if hasattr(c, 'model_dump') else c
            for c in criteria_raw
        ]
        criteria_scores = {c.get("id", "?"): c.get("score", 0) for c in criteria_list}

        if daily_progress:
            daily_progress.total_score = score_val
            daily_progress.criteria_scores = criteria_scores
            daily_progress.essay_id = essay.id
        else:
            daily_progress = DailyProgress(
                user_id=user_id,
                date=today,
                total_score=score_val,
                criteria_scores=criteria_scores,
                essay_id=essay.id,
            )
            db.add(daily_progress)

        # Update user stats
        user_result = await db.execute(select(User).where(User.id == user_id))
        user = user_result.scalar_one_or_none()
        if user:
            # Get previous score for delta
            prev_essay = await db.execute(
                select(Essay.score)
                .where(Essay.user_id == user_id, Essay.id != essay.id, Essay.score.isnot(None))
                .order_by(Essay.created_at.desc())
                .limit(1)
            )
            prev_row = prev_essay.first()
            prev_score = prev_row[0] if prev_row else None

            user.streak += 1
            user.longest_streak = max(user.longest_streak, user.streak)
            user.xp += 50
            user.level = calculate_level(user.xp)

            total_count = await db.execute(
                select(func.count(Essay.id)).where(Essay.user_id == user_id)
            )
            total_checks = total_count.scalar_one()

            # Check achievements
            ach_service = AchievementService(db)
            unlocked = await ach_service.check_and_unlock(
                user_id, "essay_checked", {
                    "total_checks": total_checks,
                    "score": score_val,
                    "prev_score": prev_score,
                    "all_max": bool(criteria_list) and all(c.get("score", 0) == c.get("max_score", 0) for c in criteria_list),
                }
            )
            await db.flush()

            result_dict = result.model_dump() if hasattr(result, 'model_dump') else result
            if unlocked:
                result_dict["unlocked_achievements"] = unlocked

            # Add anti-cheat warnings
            if anti_cheat.warnings:
                result_dict["warnings"] = anti_cheat.warnings
                result_dict["anti_cheat_risk"] = anti_cheat_risk

            return result_dict

        return result

    except RuntimeError as e:
        logger.error(f"Essay check failed: {e}")
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error in essay check: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.post("/check-image")
async def check_essay_image(
    image: UploadFile = File(...),
    subject: str = Form(default="russian"),
):
    """Upload a photo of handwritten essay for OCR + AI checking."""
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image (JPG, PNG, etc.)")

    image_data = await image.read()

    # OCR processing
    ocr_result = await ocr_service.process_image(image_data, language="rus+eng")

    if not ocr_result.full_text:
        raise HTTPException(
            status_code=400,
            detail=f"Не удалось распознать текст. {', '.join(ocr_result.warnings)}"
        )

    # Run AI check on OCR text
    try:
        result = await gemini_service.check_essay(
            text=ocr_result.full_text,
            subject=subject,
        )

        return {
            "ocr_text": ocr_result.full_text,
            "ocr_confidence": ocr_result.avg_confidence,
            "ocr_warnings": ocr_result.warnings,
            "result": result.model_dump() if hasattr(result, 'model_dump') else result,
        }
    except Exception as e:
        logger.error(f"OCR essay check failed: {e}")
        return {
            "ocr_text": ocr_result.full_text,
            "ocr_confidence": ocr_result.avg_confidence,
            "ocr_warnings": ocr_result.warnings,
            "result": None,
            "error": str(e),
        }


@router.post("/diff")
async def diff_essays(request: DiffRequest, db: AsyncSession = Depends(get_session)):
    """Compare original and revised essay versions."""
    # Fetch original essay from DB
    essay_result = await db.execute(
        select(Essay).where(Essay.id == request.original_essay_id)
    )
    original_essay = essay_result.scalar_one_or_none()

    if not original_essay:
        raise HTTPException(status_code=404, detail="Original essay not found")
    if not original_essay.result:
        raise HTTPException(status_code=400, detail="Original essay has no check result")

    # Run check on revised text
    try:
        revised_result = await gemini_service.check_essay(
            text=request.revised_text,
            subject=original_essay.subject,
        )

        diff_report = await diff_service.generate_diff_report(
            original_essay={
                "text": original_essay.text,
                "result": original_essay.result,
            },
            revised_text=request.revised_text,
            revised_result=revised_result.model_dump() if hasattr(revised_result, 'model_dump') else revised_result,
        )

        logger.info(
            f"Diff completed: {diff_report['errors_fixed']} errors fixed, "
            f"score {diff_report['score_comparison']['original_total']} -> "
            f"{diff_report['score_comparison']['revised_total']}"
        )

        return diff_report

    except Exception as e:
        logger.error(f"Diff check failed: {e}")
        raise HTTPException(status_code=503, detail="Diff processing failed")