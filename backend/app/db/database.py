"""
Async SQLite database setup for local development.
Uses SQLAlchemy async engine with aiosqlite.
"""

import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from loguru import logger

from sqlalchemy import Column, String, Integer, Float, Boolean, Text, JSON, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import event

# ---------------------------------------------------------------------------
# Engine setup
# ---------------------------------------------------------------------------

DATA_DIR = Path(__file__).parent.parent.parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"sqlite+aiosqlite:///{DATA_DIR / 'antisliv.db'}",
)

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False},
)

async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _new_id() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


# ---------------------------------------------------------------------------
# ORM Models
# ---------------------------------------------------------------------------

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=_new_id)
    email = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=True)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="student")  # student | tutor | parent
    streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    freeze_tokens = Column(Integer, default=1)
    level = Column(Integer, default=1)
    xp = Column(Integer, default=0)
    settings = Column(JSON, default=dict)
    created_at = Column(DateTime, default=_utcnow)
    updated_at = Column(DateTime, default=_utcnow, onupdate=_utcnow)


class Essay(Base):
    __tablename__ = "essays"

    id = Column(String, primary_key=True, default=_new_id)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    subject = Column(String, default="russian")
    essay_type = Column(String, default="ege_27")
    text = Column(Text, nullable=False)
    image_url = Column(String, nullable=True)
    ocr_text = Column(Text, nullable=True)
    ocr_confidence = Column(Float, nullable=True)
    result = Column(JSON, nullable=True)
    score = Column(Integer, nullable=True)
    max_score = Column(Integer, default=22)
    is_exam = Column(Boolean, default=False, server_default="0")
    exam_id = Column(String, nullable=True, index=True)
    anti_cheat_risk = Column(Float, nullable=True)
    created_at = Column(DateTime, default=_utcnow, index=True)
    updated_at = Column(DateTime, default=_utcnow, onupdate=_utcnow)


class ErrorEntry(Base):
    __tablename__ = "errors"

    id = Column(String, primary_key=True, default=_new_id)
    essay_id = Column(String, ForeignKey("essays.id", ondelete="CASCADE"), nullable=False, index=True)
    error_type = Column(String, nullable=False)  # grammar|spelling|punctuation|rhetoric|logic
    error_text = Column(Text, nullable=False)
    correction = Column(Text, nullable=True)
    is_fixed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=_utcnow)


class Achievement(Base):
    __tablename__ = "achievements"
    __table_args__ = (UniqueConstraint("user_id", "achievement_key"),)

    id = Column(String, primary_key=True, default=_new_id)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    achievement_key = Column(String, nullable=False)
    unlocked_at = Column(DateTime, default=_utcnow)


class DailyProgress(Base):
    __tablename__ = "daily_progress"
    __table_args__ = (UniqueConstraint("user_id", "date"),)

    id = Column(String, primary_key=True, default=_new_id)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    date = Column(String, nullable=False)  # YYYY-MM-DD
    criteria_scores = Column(JSON, nullable=True)
    total_score = Column(Integer, nullable=True)
    essay_id = Column(String, ForeignKey("essays.id"), nullable=True)
    created_at = Column(DateTime, default=_utcnow)


class TutorStudent(Base):
    __tablename__ = "tutor_students"
    __table_args__ = (UniqueConstraint("tutor_id", "student_id"),)

    id = Column(String, primary_key=True, default=_new_id)
    tutor_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    student_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime, default=_utcnow)


class TutorFeedback(Base):
    __tablename__ = "tutor_feedback"

    id = Column(String, primary_key=True, default=_new_id)
    essay_id = Column(String, ForeignKey("essays.id", ondelete="CASCADE"), nullable=False)
    tutor_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    comment = Column(Text, nullable=True)
    score_override = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=_utcnow)


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String, primary_key=True, default=_new_id)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    essay_id = Column(String, ForeignKey("essays.id"), nullable=True)
    role = Column(String, nullable=False)  # user | assistant
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=_utcnow)


class ExamSession(Base):
    __tablename__ = "exam_sessions"

    id = Column(String, primary_key=True, default=_new_id)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subject = Column(String, nullable=False)
    topic = Column(String, nullable=True)
    start_time = Column(DateTime, default=_utcnow)
    end_time = Column(DateTime, nullable=True)
    duration_minutes = Column(Integer, default=210)
    text = Column(Text, nullable=True)
    result = Column(JSON, nullable=True)
    status = Column(String, default="active")  # active | completed | abandoned
    created_at = Column(DateTime, default=_utcnow)


# ---------------------------------------------------------------------------
# Database lifecycle
# ---------------------------------------------------------------------------

async def init_db():
    """Create all tables on startup."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info(f"Database initialised: {DATABASE_URL}")


async def close_db():
    """Dispose engine on shutdown."""
    await engine.dispose()
    logger.info("Database connection closed")


async def get_session() -> AsyncSession:
    """FastAPI dependency that yields an async session."""
    async with async_session() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
