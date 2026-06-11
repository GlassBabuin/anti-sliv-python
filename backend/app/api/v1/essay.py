"""
Essay checking API endpoints — full implementation with OCR, diff, anti-cheat.
"""

import time
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from loguru import logger
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import DailyProgress, Essay, User, get_session
from app.models import CheckEssayRequest, DiffRequest, EssayResult
from app.services.achievement_service import AchievementService
from app.services.anti_cheat_service import get_anti_cheat_service
from app.services.diff_service import DiffService
from app.services.gemini_service import GeminiService
from app.services.ocr_service import get_ocr_service
from app.services.scoring_service import calculate_level

router = APIRouter()
gemini_service = GeminiService()
diff_service = DiffService()
anti_cheat_service = get_anti_cheat_service()
ocr_service = get_ocr_service()


def _criterion_to_dict(criterion) -> dict:
    if hasattr(criterion, "model_dump"):
        return criterion.model_dump()
    if isinstance(criterion, dict):
        return criterion
    return {
        "id": getattr(criterion, "id", ""),
        "name": getattr(criterion, "name", ""),
        "score": getattr(criterion, "score", 0),
        "max_score": getattr(criterion, "max_score", 0),
        "comment": getattr(criterion, "comment", ""),
        "quote": getattr(criterion, "quote", None),
        "suggestion": getattr(criterion, "suggestion", None),
    }


def _result_to_dict(result: EssayResult | dict) -> dict:
    if hasattr(result, "model_dump"):
        return result.model_dump()
    if isinstance(result, dict):
        return result
    raise TypeError(f"Unsupported essay result type: {type(result)!r}")


async def _ensure_user_exists(db: AsyncSession, user_id: str) -> User:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user:
        return user

    user = User(
        id=user_id,
        name="Демо Пользователь",
        email=f"{user_id}@anti-sliv.local",
        hashed_password="demo",
        role="student",
        streak=0,
        longest_streak=0,
        level=1,
        xp=0,
    )
    db.add(user)
    await db.flush()
    return user


def _update_user_streak(user: User, today: str, last_check_date: str | None) -> None:
    if last_check_date == today:
        return

    yesterday = (datetime.now(timezone.utc).date() - timedelta(days=1)).isoformat()
    if last_check_date == yesterday:
        user.streak += 1
    else:
        user.streak = 1

    user.longest_streak = max(user.longest_streak, user.streak)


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
            essay_type=request.essay_type,
            topic=request.topic,
        )
        result_dict = _result_to_dict(result)
        elapsed = time.time() - start_time
        logger.info(
            f"Essay checked in {elapsed:.2f}s — score: {result_dict['total_score']}/{result_dict['max_score']}"
        )

        anti_cheat = anti_cheat_service.analyze_text(request.text)
        anti_cheat_risk = anti_cheat.overall_risk

        user = await _ensure_user_exists(db, user_id)

        essay = Essay(
            user_id=user_id,
            subject=request.subject,
            essay_type=request.essay_type,
            text=request.text,
            result=result_dict,
            score=result_dict.get("total_score", 0),
            max_score=result_dict.get("max_score", 22),
            anti_cheat_risk=anti_cheat_risk,
        )
        db.add(essay)
        await db.flush()

        today = datetime.now(timezone.utc).date().isoformat()
        criteria_list = [_criterion_to_dict(item) for item in result_dict.get("criteria", [])]
        criteria_scores = {item.get("id", ""): item.get("score", 0) for item in criteria_list if item.get("id")}

        daily_result = await db.execute(
            select(DailyProgress).where(
                DailyProgress.user_id == user_id,
                DailyProgress.date == today,
            )
        )
        daily_progress = daily_result.scalar_one_or_none()

        if daily_progress:
            daily_progress.total_score = result_dict.get("total_score", 0)
            daily_progress.criteria_scores = criteria_scores
            daily_progress.essay_id = essay.id
        else:
            daily_progress = DailyProgress(
                user_id=user_id,
                date=today,
                total_score=result_dict.get("total_score", 0),
                criteria_scores=criteria_scores,
                essay_id=essay.id,
            )
            db.add(daily_progress)

        last_progress_result = await db.execute(
            select(DailyProgress.date)
            .where(DailyProgress.user_id == user_id, DailyProgress.date != today)
            .order_by(DailyProgress.date.desc())
            .limit(1)
        )
        last_progress_row = last_progress_result.first()
        last_check_date = last_progress_row[0] if last_progress_row else None
        _update_user_streak(user, today, last_check_date)

        prev_essay_result = await db.execute(
            select(Essay.score)
            .where(Essay.user_id == user_id, Essay.id != essay.id, Essay.score.isnot(None))
            .order_by(Essay.created_at.desc())
            .limit(1)
        )
        prev_row = prev_essay_result.first()
        prev_score = prev_row[0] if prev_row else None

        user.xp += 50
        user.level = calculate_level(user.xp)

        total_count_result = await db.execute(
            select(func.count(Essay.id)).where(Essay.user_id == user_id)
        )
        total_checks = total_count_result.scalar_one() or 0

        ach_service = AchievementService(db)
        unlocked = await ach_service.check_and_unlock(
            user_id,
            "essay_checked",
            {
                "total_checks": total_checks,
                "score": result_dict.get("total_score", 0),
                "prev_score": prev_score,
                "all_max": all(
                    item.get("score", 0) == item.get("max_score", 0)
                    for item in criteria_list
                ),
            },
        )
        await db.flush()

        if unlocked:
            result_dict["unlocked_achievements"] = unlocked
        if anti_cheat.warnings:
            result_dict["warnings"] = anti_cheat.warnings
            result_dict["anti_cheat_risk"] = anti_cheat_risk

        return result_dict

    except RuntimeError as error:
        logger.error(f"Essay check failed: {error}")
        raise HTTPException(status_code=503, detail=str(error))
    except Exception as error:
        logger.exception(f"Unexpected error in essay check: {error}")
        raise HTTPException(status_code=500, detail="Внутренняя ошибка сервера")


@router.post("/check-image")
async def check_essay_image(
    image: UploadFile = File(...),
    subject: str = Form(default="russian"),
):
    """Upload a photo of handwritten essay for OCR + AI checking (single page)."""
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Файл должен быть изображением (JPG, PNG и т.д.)")

    image_data = await image.read()
    ocr_result = await ocr_service.process_images([image_data], language="rus")

    if not ocr_result.full_text:
        raise HTTPException(
            status_code=400,
            detail=f"Не удалось распознать текст. {', '.join(ocr_result.warnings)}",
        )

    try:
        result = await gemini_service.check_essay(
            text=ocr_result.full_text,
            subject=subject,
            essay_type="ege_27",
        )

        return {
            "ocr_text": ocr_result.full_text,
            "ocr_confidence": ocr_result.avg_confidence,
            "ocr_quality": ocr_result.quality_report,
            "ocr_page_count": ocr_result.page_count,
            "ocr_pages": ocr_result.pages,
            "ocr_warnings": ocr_result.warnings,
            "result": _result_to_dict(result),
        }
    except Exception as error:
        logger.error(f"OCR essay check failed: {error}")
        return {
            "ocr_text": ocr_result.full_text,
            "ocr_confidence": ocr_result.avg_confidence,
            "ocr_quality": ocr_result.quality_report,
            "ocr_page_count": ocr_result.page_count,
            "ocr_pages": ocr_result.pages,
            "ocr_warnings": ocr_result.warnings,
            "result": None,
            "error": str(error),
        }


@router.post("/check-images")
async def check_essay_images(
    images: list[UploadFile] = File(...),
    subject: str = Form(default="russian"),
):
    """Upload up to 3 photos of handwritten essay pages for OCR + AI checking."""
    if len(images) > 3:
        raise HTTPException(status_code=400, detail="Максимум 3 страницы за одну проверку")

    if len(images) == 0:
        raise HTTPException(status_code=400, detail="Загрузите хотя бы одно изображение")

    image_data_list = []
    for img in images:
        if not img.content_type or not img.content_type.startswith("image/"):
            raise HTTPException(
                status_code=400,
                detail=f"Файл {img.filename} не является изображением",
            )
        data = await img.read()
        image_data_list.append(data)

    ocr_result = await ocr_service.process_images(image_data_list, language="rus")

    if not ocr_result.full_text:
        raise HTTPException(
            status_code=400,
            detail=f"Не удалось распознать текст. {', '.join(ocr_result.warnings)}",
        )

    try:
        result = await gemini_service.check_essay(
            text=ocr_result.full_text,
            subject=subject,
            essay_type="ege_27",
        )

        return {
            "ocr_text": ocr_result.full_text,
            "ocr_confidence": ocr_result.avg_confidence,
            "ocr_quality": ocr_result.quality_report,
            "ocr_page_count": ocr_result.page_count,
            "ocr_pages": ocr_result.pages,
            "ocr_warnings": ocr_result.warnings,
            "result": _result_to_dict(result),
        }
    except Exception as error:
        logger.error(f"OCR multi-page check failed: {error}")
        return {
            "ocr_text": ocr_result.full_text,
            "ocr_confidence": ocr_result.avg_confidence,
            "ocr_quality": ocr_result.quality_report,
            "ocr_page_count": ocr_result.page_count,
            "ocr_pages": ocr_result.pages,
            "ocr_warnings": ocr_result.warnings,
            "result": None,
            "error": str(error),
        }


@router.post("/diff")
async def diff_essays(request: DiffRequest, db: AsyncSession = Depends(get_session)):
    """Compare original and revised essay versions."""
    essay_result = await db.execute(
        select(Essay).where(Essay.id == request.original_essay_id)
    )
    original_essay = essay_result.scalar_one_or_none()

    if not original_essay:
        raise HTTPException(status_code=404, detail="Original essay not found")
    if not original_essay.result:
        raise HTTPException(status_code=400, detail="Original essay has no check result")

    try:
        revised_result = await gemini_service.check_essay(
            text=request.revised_text,
            subject=original_essay.subject,
            essay_type=original_essay.essay_type,
        )

        diff_report = await diff_service.generate_diff_report(
            original_essay={
                "text": original_essay.text,
                "result": original_essay.result,
            },
            revised_text=request.revised_text,
            revised_result=_result_to_dict(revised_result),
        )

        logger.info(
            f"Diff completed: {diff_report['errors_fixed']} errors fixed, "
            f"score {diff_report['score_comparison']['original_total']} -> "
            f"{diff_report['score_comparison']['revised_total']}"
        )
        return diff_report

    except Exception as error:
        logger.error(f"Diff check failed: {error}")
        raise HTTPException(status_code=503, detail="Diff processing failed")
