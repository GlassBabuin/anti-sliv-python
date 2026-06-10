"""
Topic Generator API endpoint.
"""

from fastapi import APIRouter, Query
from app.services.topic_generator import generate_topics

router = APIRouter()


@router.get("/generate")
async def get_topics(
    count: int = Query(default=5, ge=1, le=20),
    difficulty: str = Query(default="medium", pattern="^(easy|medium|hard)$"),
):
    """Generate EGE-style essay topics."""
    topics = generate_topics(count, difficulty)
    return {"topics": topics}