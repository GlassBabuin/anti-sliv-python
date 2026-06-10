"""
Scoring service — calculates total scores, validates per-criterion results,
computes improvement deltas, and generates progress data.
"""

import json
import math
from pathlib import Path

from loguru import logger


def load_rubric(subject: str = "russian") -> dict:
    """Load FIPI rubric JSON from shared folder."""
    rubric_paths = [
        Path(__file__).parent.parent / "shared" / "rubrics" / f"{subject}.json",
        Path("shared") / "rubrics" / f"{subject}.json",
    ]
    for path in rubric_paths:
        if path.exists():
            with open(path, "r", encoding="utf-8") as file:
                return json.load(file)
    logger.warning(f"Rubric not found for subject: {subject}")
    return {}


def calculate_total_score(criteria: list[dict]) -> int:
    """Sum up all criterion scores."""
    return sum(item.get("score", 0) for item in criteria)


def calculate_max_score(criteria: list[dict]) -> int:
    """Sum up all criterion max scores."""
    return sum(item.get("max_score", 0) for item in criteria)


def validate_result(result_data: dict) -> dict:
    """Validate and normalise the AI response against the rubric."""
    rubric = load_rubric(result_data.get("subject", "russian"))
    if not rubric:
        return result_data

    criteria_from_ai = result_data.get("criteria", [])
    rubric_criteria = {criterion["id"]: criterion for criterion in rubric.get("criteria", [])}

    validated: list[dict] = []
    for ai_criterion in criteria_from_ai:
        rubric_criterion = rubric_criteria.get(ai_criterion.get("id", ""))
        if rubric_criterion:
            max_score = rubric_criterion["max_score"]
            ai_criterion["max_score"] = max_score
            if ai_criterion.get("score", 0) > max_score:
                ai_criterion["score"] = max_score
        validated.append(ai_criterion)

    result_data["criteria"] = validated
    result_data["total_score"] = calculate_total_score(validated)
    result_data["max_score"] = calculate_max_score(validated)
    return result_data


def compute_delta(old_score: int | None, new_score: int) -> dict:
    """Compute improvement delta."""
    if old_score is None:
        return {"delta": 0, "direction": "new", "percentage": 0}

    delta = new_score - old_score
    direction = "up" if delta > 0 else "down" if delta < 0 else "same"
    percentage = round((delta / old_score * 100), 1) if old_score else 0
    return {"delta": delta, "direction": direction, "percentage": percentage}


def calculate_level(xp: int) -> int:
    """Calculate level using the project formula: floor(1 + sqrt(xp / 100))."""
    return max(1, int(1 + math.sqrt(max(0, xp) / 100)))


def xp_for_next_level(current_level: int) -> int:
    """Return the XP threshold required to reach the next level."""
    safe_level = max(1, current_level)
    return safe_level**2 * 100


def xp_until_next_level(xp: int) -> int:
    """Return remaining XP required to reach the next level."""
    current_level = calculate_level(xp)
    next_threshold = xp_for_next_level(current_level)
    return max(0, next_threshold - xp)
