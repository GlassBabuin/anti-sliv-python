"""
Anti-Sliv Backend — Helper utilities.
"""

import re
import json
from typing import Any


def truncate(text: str, max_length: int = 200) -> str:
    """Truncate text to max_length, adding ellipsis if needed."""
    if len(text) <= max_length:
        return text
    return text[:max_length - 3] + "..."


def slugify(text: str) -> str:
    """Convert text to URL-friendly slug."""
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_-]+', '-', text)
    return text


def safe_json_parse(text: str, default: Any = None) -> Any:
    """Safely parse JSON string, returning default on failure."""
    try:
        return json.loads(text)
    except (json.JSONDecodeError, TypeError):
        return default


def calculate_percentage(part: int | float, total: int | float) -> float:
    """Calculate percentage, handling division by zero."""
    if total == 0:
        return 0.0
    return round((part / total) * 100, 1)