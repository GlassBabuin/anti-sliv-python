"""
User profile API endpoints.
"""

from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from loguru import logger
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import UserProfile, ProgressStats, AchievementInfo
from app.db.database import (
    get_session, User, Essay, DailyProgress,
    Achievement as DBAchievement,
)
from app.services.achievement_service import AchievementService, ACHIEVEMENTS
from app.services.scoring_service import calculate_level, xp_until_next_level

router = APIRouter()


@router.get("/profile", response_model=UserProfile)
async def get_profile(
    user_id: str = "demo_user",
    db: AsyncSession = Depends(get_session),
):
    """Get user profile with streak, level, XP."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        # Create demo user on first access
        user = User(
            id=user_id,
            name="Демо Пользователь",
            email="demo@anti-sliv.ru",
            hashed_password="demo",
            role="student",
            streak=7,
            longest_streak=14,
            level=3,
            xp=450,
        )
        db.add(user)
        await db.flush()

    # Count total essays
    count_result = await db.execute(
        select(func.count(Essay.id)).where(Essay.user_id == user_id)
    )
    total_checks = count_result.scalar_one() or 0

    # Average score
    avg_result = await db.execute(
        select(func.avg(Essay.score)).where(Essay.user_id == user_id)
    )
    avg_score = float(avg_result.scalar_one() or 0)

    return UserProfile(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        streak=user.streak,
        longest_streak=user.longest_streak,
        level=user.level,
        xp=user.xp,
        total_checks=total_checks,
        average_score=round(avg_score, 1),
    )


@router.get("/progress", response_model=ProgressStats)
async def get_progress(
    user_id: str = "demo_user",
    db: AsyncSession = Depends(get_session),
):
    """Get user progress stats and history."""
    # Total checks
    count_result = await db.execute(
        select(func.count(Essay.id)).where(Essay.user_id == user_id)
    )
    total_checks = count_result.scalar_one() or 0

    # Average score
    avg_result = await db.execute(
        select(func.avg(Essay.score)).where(Essay.user_id == user_id)
    )
    avg_score = float(avg_result.scalar_one() or 0)

    # Get user
    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one_or_none()

    if not user:
        return ProgressStats()

    # Get progress history (last 8 weeks)
    progress_result = await db.execute(
        select(DailyProgress)
        .where(DailyProgress.user_id == user_id)
        .order_by(DailyProgress.date.desc())
        .limit(56)
    )
    progress_rows = progress_result.scalars().all()

    history = []
    for row in progress_rows:
        history.append({
            "date": row.date,
            "total_score": row.total_score,
            "criteria_scores": row.criteria_scores,
            "essay_id": row.essay_id,
        })

    # Achievements
    ach_result = await db.execute(
        select(func.count(DBAchievement.id)).where(DBAchievement.user_id == user_id)
    )
    achievements_unlocked = ach_result.scalar_one() or 0

    next_level_xp = xp_until_next_level(user.xp)

    return ProgressStats(
        total_checks=total_checks,
        average_score=round(avg_score, 1),
        current_streak=user.streak,
        longest_streak=user.longest_streak,
        level=user.level,
        xp=user.xp,
        xp_to_next_level=next_level_xp,
        achievements_unlocked=achievements_unlocked,
        achievements_total=len(ACHIEVEMENTS),
        progress_history=history,
    )


@router.get("/achievements")
async def get_achievements(
    user_id: str = "demo_user",
    db: AsyncSession = Depends(get_session),
):
    """Get all achievements for user."""
    ach_service = AchievementService(db)
    achievements = await ach_service.get_all_for_user(user_id)
    return {"achievements": achievements}


@router.get("/streak")
async def get_streak(
    user_id: str = "demo_user",
    db: AsyncSession = Depends(get_session),
):
    """Get user streak info."""
    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one_or_none()

    if not user:
        return {
            "current_streak": 0,
            "longest_streak": 0,
            "last_check_date": None,
            "freeze_tokens": 0,
        }

    # Last check date
    last_result = await db.execute(
        select(DailyProgress.date)
        .where(DailyProgress.user_id == user_id)
        .order_by(DailyProgress.date.desc())
        .limit(1)
    )
    last_row = last_result.first()
    last_check_date = last_row[0] if last_row else None

    return {
        "current_streak": user.streak,
        "longest_streak": user.longest_streak,
        "last_check_date": last_check_date,
        "freeze_tokens": user.freeze_tokens,
    }


@router.get("/history")
async def get_essay_history(
    user_id: str = "demo_user",
    limit: int = 20,
    offset: int = 0,
    db: AsyncSession = Depends(get_session),
):
    """Get user's essay check history."""
    result = await db.execute(
        select(Essay)
        .where(Essay.user_id == user_id)
        .order_by(Essay.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    essays = result.scalars().all()

    history = []
    for essay in essays:
        history.append({
            "id": essay.id,
            "subject": essay.subject,
            "essay_type": essay.essay_type,
            "score": essay.score,
            "max_score": essay.max_score,
            "text_preview": essay.text[:100] + "..." if essay.text and len(essay.text) > 100 else essay.text,
            "created_at": essay.created_at.isoformat() if essay.created_at else None,
            "is_exam": essay.is_exam,
        })

    return {"essays": history, "total": len(history)}
