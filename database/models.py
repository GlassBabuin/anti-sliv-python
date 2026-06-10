"""
Модели базы данных для Анти-Слив
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    email = Column(String(255), unique=True, nullable=True)
    telegram_id = Column(String(50), unique=True, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    plan = Column(String(20), default="free")  # free / pro / teacher

    essays = relationship("Essay", back_populates="user")


class Essay(Base):
    __tablename__ = "essays"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    text = Column(Text, nullable=False)
    essay_type = Column(String(30), default="ege_russian_27")
    created_at = Column(DateTime, default=datetime.utcnow)

    evaluation = relationship("Evaluation", uselist=False, back_populates="essay")
    user = relationship("User", back_populates="essays")


class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True)
    essay_id = Column(Integer, ForeignKey("essays.id"), unique=True)
    total_score = Column(Integer)
    max_score = Column(Integer)
    percentage = Column(Integer)
    criteria = Column(JSON)           # Список критериев
    top_recommendations = Column(JSON)
    overall_tone = Column(Text)
    strengths = Column(JSON)
    weaknesses = Column(JSON)
    ai_reasoning = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    essay = relationship("Essay", back_populates="evaluation")
