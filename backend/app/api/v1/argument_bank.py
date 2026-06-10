"""
Argument Bank API endpoints.
"""

from fastapi import APIRouter, Query
from app.services.argument_bank import (
    ALL_ARGUMENTS, get_arguments_by_keywords, get_random_arguments,
    get_arguments_by_type, Argument as Arg
)

router = APIRouter()


def arg_to_dict(a: Arg) -> dict:
    return {
        "id": a.id,
        "title": a.title,
        "source": a.source,
        "author": a.author,
        "year": a.year,
        "description": a.description,
        "problem_keywords": a.problem_keywords,
        "quote": a.quote,
        "difficulty": a.difficulty,
    }


@router.get("/all")
async def get_all_arguments():
    """Get all arguments."""
    return {"arguments": [arg_to_dict(a) for a in ALL_ARGUMENTS]}


@router.get("/search")
async def search_arguments(keywords: str = Query(...)):
    """Search arguments by keywords."""
    kws = [k.strip() for k in keywords.split(",") if k.strip()]
    results = get_arguments_by_keywords(kws)
    return {"arguments": [arg_to_dict(a) for a in results], "count": len(results)}


@router.get("/random")
async def get_random(count: int = Query(default=5, ge=1, le=20)):
    """Get random arguments."""
    results = get_random_arguments(count)
    return {"arguments": [arg_to_dict(a) for a in results]}


@router.get("/by-type/{type}")
async def get_by_type(type: str, count: int = Query(default=5, ge=1, le=20)):
    """Get arguments by type: literary, historical, scientific."""
    results = get_arguments_by_type(type, count)
    return {"arguments": [arg_to_dict(a) for a in results]}