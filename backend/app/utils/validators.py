"""
Input validators for Anti-Sliv backend.
"""

import re
from typing import Optional


def validate_essay_text(text: str) -> tuple[bool, Optional[str]]:
    """Validate essay text for length and content."""
    if not text or not text.strip():
        return False, "Текст сочинения не может быть пустым"

    if len(text.strip()) < 100:
        return False, f"Минимальная длина сочинения — 100 символов (сейчас: {len(text.strip())})"

    if len(text.strip()) > 5000:
        return False, f"Максимальная длина сочинения — 5000 символов (сейчас: {len(text.strip())})"

    # Check for minimum word count (EGE requires 150+)
    words = text.strip().split()
    if len(words) < 50:
        return False, f"Сочинение слишком короткое. Минимум 50 слов (сейчас: {len(words)})"

    return True, None


def validate_subject(subject: str) -> tuple[bool, Optional[str]]:
    """Validate subject name."""
    valid_subjects = {"russian", "literature", "social_studies", "english", "history"}
    if subject not in valid_subjects:
        return False, f"Недопустимый предмет: {subject}. Доступные: {', '.join(valid_subjects)}"
    return True, None


def validate_essay_type(essay_type: str) -> tuple[bool, Optional[str]]:
    """Validate essay type."""
    valid_types = {"ege_27", "oge_9", "exam"}
    if essay_type not in valid_types:
        return False, f"Недопустимый тип: {essay_type}. Доступные: {', '.join(valid_types)}"
    return True, None


def sanitize_input(text: str) -> str:
    """Sanitize user input — remove potentially harmful characters."""
    # Remove null bytes
    text = text.replace('\x00', '')
    # Remove control characters except newlines and tabs
    text = re.sub(r'[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]', '', text)
    # Limit length
    return text[:10000]


def validate_email(email: str) -> tuple[bool, Optional[str]]:
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(pattern, email):
        return False, "Неверный формат email"
    if len(email) > 255:
        return False, "Email слишком длинный"
    return True, None


def validate_password(password: str) -> tuple[bool, Optional[str]]:
    """Validate password strength."""
    if len(password) < 6:
        return False, "Пароль должен содержать минимум 6 символов"
    if len(password) > 128:
        return False, "Пароль слишком длинный (максимум 128 символов)"
    return True, None
