"""
Analytics API endpoints — real data from SQLite.
"""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from loguru import logger

from app.db.database import get_session, DailyProgress, Essay, User

router = APIRouter()


@router.get("/heatmap")
async def get_heatmap(
    user_id: str = "demo_user",
    db: AsyncSession = Depends(get_session),
):
    """
    Get error heatmap data.
    Rows: weeks (last 8)
    Columns: K1-K10 criteria
    Values: 2 (max), 1 (partial), 0 (bad)
    """
    # Get daily progress for last 8 weeks
    result = await db.execute(
        select(DailyProgress)
        .where(DailyProgress.user_id == user_id)
        .order_by(DailyProgress.date.desc())
        .limit(56)  # 8 weeks * 7 days
    )
    progress_rows = result.scalars().all()

    # Build week groups
    weeks = {}
    for row in progress_rows:
        date = datetime.strptime(row.date, "%Y-%m-%d")
        week_num = date.isocalendar()[1]
        if week_num not in weeks:
            weeks[week_num] = []
        if row.criteria_scores:
            weeks[week_num].append(row.criteria_scores)

    # Aggregate per week
    criteria_ids = ["K1", "K2", "K3", "K4", "K5", "K6", "K7", "K8", "K9", "K10"]
    heatmap_data = []
    for week_num, scores_list in sorted(weeks.items(), reverse=True):
        week_scores = []
        for cid in criteria_ids:
            values = [s.get(cid, 0) for s in scores_list if cid in s]
            avg = sum(values) / len(values) if values else 0
            week_scores.append(round(avg))
        heatmap_data.append(week_scores)

    week_labels = [f"Неделя {i+1}" for i in range(len(heatmap_data))]

    return {
        "weeks": week_labels,
        "criteria": criteria_ids,
        "data": heatmap_data if heatmap_data else [[0]*10 for _ in range(4)],
    }


@router.get("/forecast")
async def get_forecast(
    user_id: str = "demo_user",
    db: AsyncSession = Depends(get_session),
):
    """
    Get EGE score forecast based on progress.
    """
    # Get recent essays
    result = await db.execute(
        select(Essay.score)
        .where(Essay.user_id == user_id, Essay.score.isnot(None))
        .order_by(Essay.created_at.desc())
        .limit(10)
    )
    scores = [row[0] for row in result.all()]

    if not scores:
        return {
            "current_level": "Недостаточно данных",
            "predicted_score": "—",
            "confidence": 0,
            "focus_areas": [],
            "days_to_exam": 45,
        }

    avg_recent = sum(scores[:3]) / len(scores[:3]) if len(scores) >= 3 else scores[0]

    # Determine current level
    if avg_recent >= 20:
        current_level = "20-22"
    elif avg_recent >= 17:
        current_level = "17-19"
    elif avg_recent >= 14:
        current_level = "14-16"
    else:
        current_level = "Ниже 14"

    # Predict improvement
    trend = 0
    if len(scores) >= 2:
        trend = scores[0] - scores[1]

    predicted_high = min(22, int(avg_recent + max(0, trend) + 1))
    predicted_low = max(0, int(avg_recent - 1))
    confidence = min(0.95, 0.5 + len(scores) * 0.05)

    # Find weak criteria
    if scores:
        last_essay = await db.execute(
            select(Essay.result)
            .where(Essay.user_id == user_id, Essay.score.isnot(None))
            .order_by(Essay.created_at.desc())
            .limit(1)
        )
        last_result = last_essay.scalar_one_or_none()
        focus_areas = []
        if last_result and "criteria" in last_result:
            for c in last_result["criteria"]:
                if c["score"] < c["max_score"]:
                    focus_areas.append({
                        "criterion": c["id"],
                        "name": c["name"],
                        "current_score": c["score"],
                        "max_score": c["max_score"],
                        "potential_gain": c["max_score"] - c["score"],
                    })
    else:
        focus_areas = []

    return {
        "current_level": current_level,
        "predicted_score": f"{predicted_low}-{predicted_high}",
        "confidence": round(confidence, 2),
        "focus_areas": focus_areas,
        "recent_scores": scores[:8],
        "days_to_exam": 45,
    }


@router.get("/leaderboard")
async def get_leaderboard(
    subject: str = "russian",
    limit: int = 20,
    db: AsyncSession = Depends(get_session),
):
    """
    Get anonymous leaderboard.
    """
    # Get top users by average score
    result = await db.execute(
        select(
            Essay.user_id,
            func.avg(Essay.score).label("avg_score"),
            func.count(Essay.id).label("total_checks"),
        )
        .where(Essay.subject == subject)
        .group_by(Essay.user_id)
        .order_by(func.avg(Essay.score).desc())
        .limit(limit)
    )
    rows = result.all()

    rankings = []
    for i, row in enumerate(rows, 1):
        rankings.append({
            "rank": i,
            "anonymous_id": f"User-{row.user_id[:6]}",
            "level": row.total_checks // 5 + 1,
            "avg_score": round(row.avg_score, 1) if row.avg_score else 0,
            "total_checks": row.total_checks,
        })

    # Count total participants
    total_result = await db.execute(
        select(func.count(func.distinct(Essay.user_id)))
        .where(Essay.subject == subject)
    )
    total_participants = total_result.scalar_one() or 0

    return {
        "subject": subject,
        "total_participants": total_participants,
        "rankings": rankings,
    }


@router.get("/progress-chart")
async def get_progress_chart(
    user_id: str = "demo_user",
    db: AsyncSession = Depends(get_session),
):
    """
    Get progress data for chart visualization.
    """
    result = await db.execute(
        select(Essay)
        .where(Essay.user_id == user_id, Essay.score.isnot(None))
        .order_by(Essay.created_at.asc())
        .limit(50)
    )
    essays = result.scalars().all()

    chart_data = []
    for essay in essays:
        chart_data.append({
            "date": essay.created_at.strftime("%Y-%m-%d") if essay.created_at else "",
            "score": essay.score,
            "max_score": essay.max_score,
            "subject": essay.subject,
        })

    return {"data": chart_data}
