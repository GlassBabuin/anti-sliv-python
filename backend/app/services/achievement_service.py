"""
Achievement service — tracks and unlocks achievements.
"""

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timezone
from loguru import logger

from app.db.database import Achievement, User
from app.services.scoring_service import calculate_level

# ---------------------------------------------------------------------------
# Achievement definitions
# ---------------------------------------------------------------------------

ACHIEVEMENTS = {
    "first_check": {
        "name": "Первый шаг",
        "xp": 50,
        "desc": "Первая проверка сочинения",
        "icon": "CheckCircle2",
    },
    "five_checks": {
        "name": "Писатель",
        "xp": 100,
        "desc": "5 проверок сочинений",
        "icon": "FileText",
    },
    "ten_checks": {
        "name": "Практик",
        "xp": 200,
        "desc": "10 проверок сочинений",
        "icon": "Layers",
    },
    "streak_7": {
        "name": "На огне",
        "xp": 150,
        "desc": "7 дней подряд",
        "icon": "Flame",
    },
    "streak_30": {
        "name": "Преданный",
        "xp": 500,
        "desc": "30 дней подряд",
        "icon": "Flame",
    },
    "score_18": {
        "name": "Хороший старт",
        "xp": 100,
        "desc": "18+ баллов за сочинение",
        "icon": "TrendingUp",
    },
    "score_20": {
        "name": "Сильный",
        "xp": 250,
        "desc": "20+ баллов за сочинение",
        "icon": "Award",
    },
    "score_perfect": {
        "name": "Эксперт",
        "xp": 500,
        "desc": "Максимальный балл — 22/22",
        "icon": "Trophy",
    },
    "improvement_3": {
        "name": "Рост",
        "xp": 200,
        "desc": "Улучшение на 3+ балла",
        "icon": "TrendingUp",
    },
    "improvement_5": {
        "name": "Прорыв",
        "xp": 350,
        "desc": "Улучшение на 5+ баллов",
        "icon": "Zap",
    },
    "diff_used": {
        "name": "Работа над ошибками",
        "xp": 100,
        "desc": "Использован diff-режим",
        "icon": "RotateCcw",
    },
    "exam_mode_complete": {
        "name": "Готов к экзамену",
        "xp": 150,
        "desc": "Пройден режим экзамена",
        "icon": "Clock",
    },
    "trainer_complete": {
        "name": "Знаток",
        "xp": 300,
        "desc": "Пройден весь тренажёр",
        "icon": "BookOpen",
    },
    "all_criteria_max": {
        "name": "Безупречно",
        "xp": 400,
        "desc": "Все критерии на максимум",
        "icon": "Star",
    },
}


class AchievementService:
    def __init__(self, db: AsyncSession):
        self.db = db

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def check_and_unlock(self, user_id: str, event: str, data: dict) -> list[dict]:
        """Check conditions for an event and unlock matching achievements."""
        unlocked: list[dict] = []

        match event:
            case "essay_checked":
                unlocked = await self._check_essay_events(user_id, data)
            case "streak_updated":
                unlocked = await self._check_streak_events(user_id, data)
            case "diff_used":
                unlocked = await self._unlock_single(user_id, "diff_used")
            case "exam_completed":
                unlocked = await self._unlock_single(user_id, "exam_mode_complete")
            case "trainer_completed":
                unlocked = await self._unlock_single(user_id, "trainer_complete")
            case _:
                pass

        for ach in unlocked:
            logger.info(f"Achievement unlocked: user={user_id}, key={ach['key']}")

        return unlocked

    # ------------------------------------------------------------------
    # Event-specific checkers
    # ------------------------------------------------------------------

    async def _check_essay_events(self, user_id: str, data: dict) -> list[dict]:
        total_checks: int = data.get("total_checks", 0)
        score: int = data.get("score", 0)
        prev_score: int | None = data.get("prev_score")

        unlocked: list[dict] = []

        # Check counts
        if total_checks >= 1 and not await self._has(user_id, "first_check"):
            unlocked += await self._unlock_single(user_id, "first_check")
        if total_checks >= 5 and not await self._has(user_id, "five_checks"):
            unlocked += await self._unlock_single(user_id, "five_checks")
        if total_checks >= 10 and not await self._has(user_id, "ten_checks"):
            unlocked += await self._unlock_single(user_id, "ten_checks")

        # Check scores
        if score >= 18 and not await self._has(user_id, "score_18"):
            unlocked += await self._unlock_single(user_id, "score_18")
        if score >= 20 and not await self._has(user_id, "score_20"):
            unlocked += await self._unlock_single(user_id, "score_20")
        if score >= 22 and not await self._has(user_id, "score_perfect"):
            unlocked += await self._unlock_single(user_id, "score_perfect")

        # Check improvement
        if prev_score is not None:
            delta = score - prev_score
            if delta >= 5 and not await self._has(user_id, "improvement_5"):
                unlocked += await self._unlock_single(user_id, "improvement_5")
            elif delta >= 3 and not await self._has(user_id, "improvement_3"):
                unlocked += await self._unlock_single(user_id, "improvement_3")

        # All criteria max
        if score >= 22 and data.get("all_max", False):
            if not await self._has(user_id, "all_criteria_max"):
                unlocked += await self._unlock_single(user_id, "all_criteria_max")

        return unlocked

    async def _check_streak_events(self, user_id: str, data: dict) -> list[dict]:
        streak: int = data.get("streak", 0)
        unlocked: list[dict] = []

        if streak >= 7 and not await self._has(user_id, "streak_7"):
            unlocked += await self._unlock_single(user_id, "streak_7")
        if streak >= 30 and not await self._has(user_id, "streak_30"):
            unlocked += await self._unlock_single(user_id, "streak_30")

        return unlocked

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    async def _has(self, user_id: str, key: str) -> bool:
        stmt = select(Achievement).where(
            Achievement.user_id == user_id,
            Achievement.achievement_key == key,
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none() is not None

    async def _unlock_single(self, user_id: str, key: str) -> list[dict]:
        if key not in ACHIEVEMENTS:
            return []

        if await self._has(user_id, key):
            return []

        ach_def = ACHIEVEMENTS[key]
        new_ach = Achievement(
            user_id=user_id,
            achievement_key=key,
            unlocked_at=datetime.now(timezone.utc),
        )
        self.db.add(new_ach)

        # Award XP
        user_result = await self.db.execute(select(User).where(User.id == user_id))
        user = user_result.scalar_one_or_none()
        if user:
            user.xp += ach_def["xp"]
            user.level = calculate_level(user.xp)

        await self.db.flush()

        return [{
            "key": key,
            **ach_def,
        }]

    async def get_all_for_user(self, user_id: str) -> list[dict]:
        """Return all achievements with unlock status."""
        stmt = select(Achievement).where(Achievement.user_id == user_id)
        result = await self.db.execute(stmt)
        unlocked_keys = {a.achievement_key: a.unlocked_at for a in result.scalars().all()}

        achievements = []
        for key, defn in ACHIEVEMENTS.items():
            achievements.append({
                **defn,
                "key": key,
                "unlocked_at": unlocked_keys.get(key),
                "is_unlocked": key in unlocked_keys,
            })
        return achievements
