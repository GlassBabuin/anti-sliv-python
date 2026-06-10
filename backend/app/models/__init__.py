"""
Anti-Sliv Pydantic Models
"""

from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime


class CriterionResult(BaseModel):
    """Result for a single FIPI criterion"""
    id: str = Field(..., description="Criterion ID (e.g., K1)")
    name: str = Field(..., description="Criterion name in Russian")
    max_score: int = Field(..., ge=0, le=3)
    score: int = Field(..., ge=0)
    comment: str = Field(..., description="AI explanation for the score")
    quote: Optional[str] = Field(None, description="Quote from essay if error found")
    suggestion: Optional[str] = Field(None, description="How to improve")

    @field_validator("score")
    @classmethod
    def score_not_exceed_max(cls, v, info):
        if "max_score" in info.data and v > info.data["max_score"]:
            raise ValueError(f"Score ({v}) cannot exceed max_score ({info.data['max_score']})")
        return v


class ErrorDetail(BaseModel):
    """Specific error found in the essay"""
    type: str = Field(..., description="grammar|spelling|punctuation|rhetoric|logic")
    text: str = Field(..., description="The fragment with the error")
    explanation: str = Field(..., description="What is wrong and why")
    correction: str = Field(..., description="How it should be written")


class EssayResult(BaseModel):
    """Complete essay check result"""
    total_score: int = Field(..., ge=0)
    max_score: int = Field(default=22, ge=0)
    criteria: list[CriterionResult] = Field(...)
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    recommendations: list[str] = Field(default_factory=list)
    error_details: list[ErrorDetail] = Field(default_factory=list)
    motivational_message: str = Field(default="", description="Friendly encouraging message")

    @property
    def percentage(self) -> float:
        return round(self.total_score / self.max_score * 100, 1) if self.max_score > 0 else 0


class CheckEssayRequest(BaseModel):
    """Request body for essay checking"""
    text: str = Field(..., min_length=100, max_length=5000, description="Essay text")
    subject: str = Field(default="russian", description="Subject (russian, literature, etc.)")
    essay_type: str = Field(default="ege_27", description="Essay type/task number")

    @field_validator("text")
    @classmethod
    def text_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Essay text cannot be empty")
        return v.strip()


class DiffRequest(BaseModel):
    """Request body for essay diff comparison"""
    original_essay_id: str = Field(..., description="ID of the original essay")
    revised_text: str = Field(..., min_length=100, max_length=5000, description="Revised essay text")


class ChatRequest(BaseModel):
    """Request body for AI tutor chat"""
    question: str = Field(..., min_length=1, max_length=2000)
    context_essay_id: Optional[str] = Field(None, description="Related essay check ID")


class TopicGenerateRequest(BaseModel):
    """Request body for topic generation"""
    subject: str = Field(default="russian")
    difficulty: str = Field(default="medium", pattern="^(easy|medium|hard)$")
    count: int = Field(default=5, ge=1, le=20)


class ExamStartRequest(BaseModel):
    """Request body for starting exam mode"""
    subject: str = Field(default="russian")
    duration_minutes: int = Field(default=210, ge=30, le=240, description="Exam duration in minutes")


class ExamSubmitRequest(BaseModel):
    """Request body for submitting exam"""
    exam_id: str = Field(...)
    text: str = Field(..., min_length=100, max_length=5000)


class UserProfile(BaseModel):
    """User profile response"""
    id: str
    name: Optional[str] = None
    email: str
    role: str = "student"
    streak: int = 0
    longest_streak: int = 0
    level: int = 1
    xp: int = 0
    total_checks: int = 0
    average_score: float = 0.0
    created_at: Optional[datetime] = None


class AchievementInfo(BaseModel):
    """Achievement info"""
    key: str
    name: str
    description: str
    xp_reward: int
    unlocked_at: Optional[datetime] = None
    icon: str = "trophy"


class ProgressStats(BaseModel):
    """User progress statistics"""
    total_checks: int = 0
    average_score: float = 0.0
    current_streak: int = 0
    longest_streak: int = 0
    level: int = 1
    xp: int = 0
    xp_to_next_level: int = 0
    achievements_unlocked: int = 0
    achievements_total: int = 0
    progress_history: list[dict] = []
    heatmap: dict = {}


class ChatMessage(BaseModel):
    """Chat message for AI tutor"""
    id: Optional[str] = None
    user_id: str = "demo_user"
    essay_id: Optional[str] = None
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=5000)
    created_at: Optional[datetime] = None
