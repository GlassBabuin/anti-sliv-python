"""
Scoring service — calculates total scores, validates per-criterion results,
computes improvement deltas, and generates progress data.
"""

import json
from pathlib import Path
from datetime import datetime, timezone
from loguru import logger


def load_rubric(subject: str = "russian") -> dict:
    """Load FIPI rubric JSON from shared folder."""
    rubric_paths = [
        Path(__file__).parent.parent / "shared" / "rubrics" / f"{subject}.json",
        Path("shared") / "rubrics" / f"{subject}.json",
    ]
    for p in rubric_paths:
        if p.exists():
            with open(p, "r", encoding="utf-8") as f:
                return json.load(f)
    logger.warning(f"Rubric not found for subject: {subject}")
    return {}


def calculate_total_score(criteria: list[dict]) -> int:
    """Sum up all criterion scores."""
    return sum(c.get("score", 0) for c in criteria)


def calculate_max_score(criteria: list[dict]) -> int:
    """Sum up all criterion max scores."""
    return sum(c.get("max_score", 0) for c in criteria)


def validate_result(result_data: dict) -> dict:
    """Validate and normalise the AI response against the rubric."""
    rubric = load_rubric(result_data.get("subject", "russian"))
    if not rubric:
        return result_data

    criteria_from_ai = result_data.get("criteria", [])
    rubric_criteria = {c["id"]: c for c in rubric.get("criteria", [])}

    validated = []
    for ai_c in criteria_from_ai:
        rubric_c = rubric_criteria.get(ai_c.get("id", ""))
        if rubric_c:
            max_s = rubric_c["max_score"]
            if ai_c.get("score", 0) > max_s:
                ai_c["score"] = max_s
        validated.append(ai_c)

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
    pct = round((delta / old_score * 100), 1) if old_score else 0
    return {"delta": delta, "direction": direction, "percentage": pct}


def calculate_level(xp: int) -> int:
    """level = floor(1 + sqrt(xp / 100))"""
    import math
    return max(1, int(1 + math.sqrt(xp / 100)))


def xp_for_next_level(current_level: int) -> int:
    """Minimum XP needed to reach `current_level + 1`."""
    return (current_level) ** 2 * 100
