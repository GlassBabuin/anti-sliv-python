"""
Анти-чит сервис — детекция шаблонов, AI-генерации и копирования.
"""

import re
import hashlib
from typing import Optional
from dataclasses import dataclass, field
from loguru import logger


@dataclass
class AntiCheatResult:
    """Result of anti-cheat analysis."""
    overall_risk: float = 0.0  # 0.0 - 1.0
    template_match: bool = False
    template_similarity: float = 0.0
    ai_generated_probability: float = 0.0
    copy_paste_detected: bool = False
    suspicious_phrases: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    flagged_passages: list[dict] = field(default_factory=list)


# Known essay templates (common "sliv" patterns)
KNOWN_TEMPLATES = [
    "В современном мире проблема",
    "Каждый человек задумывается о том",
    "Тема, поднятая автором, актуальна во все времена",
    "Невозможно остаться равнодушным",
    "Автор обращает наше внимание на проблему",
    "В данном тексте автор поднимает проблему",
    "Проблема, предложенная для анализа, является",
    "Размышляя над данной проблемой, автор приходит к выводу",
    "Автор убеждает нас в том, что",
    "Позиция автора ясна и однозначна",
    "Я полностью согласен с позицией автора",
    "Нельзя не согласиться с мнением автора",
    "Трудно не согласиться с автором",
    "Автор прав, утверждая, что",
    "В заключение хочется сказать",
    "Подводя итог, можно сказать",
    "Таким образом, можно сделать вывод",
    "В concluzion можно сказать",
    "Всё вышесказанное позволяет утверждать",
]

# AI-generated text patterns
AI_PATTERNS = [
    r"(?:во-первых|во-вторых|в-третьих).*?(?:в-четвёртых|в-пятых)",  # Too structured
    r"(?:как уже было сказано|как отмечалось выше).*?(?:в заключение|подводя итог)",  # Template-like transitions
    r"(?:является актуальным|представляет большой интерес|имеет большое значение)",  # AI cliches
    r"(?:следует отметить|стоит отметить|нельзя не отметить)",  # AI filler phrases
    r"(?:в современном мире|в наше время|в текущих реалиях)",  # Generic openings
]


class AntiCheatService:
    """Service for detecting template usage, AI generation, and copy-paste."""

    def __init__(self):
        self._template_hashes: dict[str, str] = {}

    def analyze_text(self, text: str) -> AntiCheatResult:
        """Run full anti-cheat analysis on essay text."""
        result = AntiCheatResult()

        # 1. Template detection
        template_check = self._check_templates(text)
        result.template_match = template_check["is_match"]
        result.template_similarity = template_check["similarity"]

        # 2. AI-generated text detection
        ai_check = self._check_ai_generated(text)
        result.ai_generated_probability = ai_check["probability"]
        result.suspicious_phrases = ai_check["suspicious"]

        # 3. Copy-paste detection
        copy_check = self._check_copy_paste(text)
        result.copy_paste_detected = copy_check["detected"]
        result.flagged_passages = copy_check["passages"]

        # 4. Calculate overall risk
        risk_factors = []
        if result.template_similarity > 0.6:
            risk_factors.append(result.template_similarity * 0.4)
        if result.ai_generated_probability > 0.5:
            risk_factors.append(result.ai_generated_probability * 0.35)
        if result.copy_paste_detected:
            risk_factors.append(0.8)

        if risk_factors:
            result.overall_risk = min(1.0, sum(risk_factors) / len(risk_factors))

        # 5. Generate warnings
        result.warnings = self._generate_warnings(result)

        return result

    def _check_templates(self, text: str) -> dict:
        """Check if text matches known essay templates."""
        text_lower = text.lower()
        matches = 0

        for template in KNOWN_TEMPLATES:
            if template.lower() in text_lower:
                matches += 1

        similarity = matches / len(KNOWN_TEMPLATES) if KNOWN_TEMPLATES else 0
        is_match = similarity > 0.3

        return {
            "is_match": is_match,
            "similarity": round(similarity, 3),
            "matched_count": matches,
        }

    def _check_ai_generated(self, text: str) -> dict:
        """Analyze text patterns that indicate AI generation."""
        suspicious = []
        pattern_count = 0

        for pattern in AI_PATTERNS:
            matches = re.findall(pattern, text, re.IGNORECASE)
            if matches:
                pattern_count += len(matches)
                suspicious.extend(matches)

        # Calculate probability based on pattern density
        words = len(text.split())
        if words > 0:
            probability = min(1.0, pattern_count / max(1, words / 50))
        else:
            probability = 0.0

        return {
            "probability": round(probability, 3),
            "suspicious": suspicious[:10],  # Top 10
        }

    def _check_copy_paste(self, text: str) -> dict:
        """Detect signs of copy-paste (uniform formatting, sudden changes)."""
        detected = False
        passages = []

        # Check for uniform sentence length (bot-like)
        sentences = re.split(r'[.!?]+', text)
        sentences = [s.strip() for s in sentences if s.strip()]

        if len(sentences) > 5:
            lengths = [len(s) for s in sentences]
            avg_len = sum(lengths) / len(lengths)
            variance = sum((l - avg_len) ** 2 for l in lengths) / len(lengths)
            std_dev = variance ** 0.5

            # Very low variance might indicate copy-paste
            if std_dev < avg_len * 0.1 and avg_len > 20:
                detected = True
                passages.append({
                    "type": "uniform_length",
                    "description": "Подозрительно одинаковая длина предложений",
                    "confidence": 0.7,
                })

        # Check for HTML tags (copy from web)
        html_tags = re.findall(r'<[^>]+>', text)
        if html_tags:
            detected = True
            passages.append({
                "type": "html_tags",
                "description": f"Найдены HTML-теги ({len(html_tags)} шт.)",
                "confidence": 0.9,
            })

        # Check for markdown formatting (copy from another source)
        markdown_patterns = re.findall(r'\*\*[^*]+\*\*|__[^_]+__|#[^#]+', text)
        if markdown_patterns:
            passages.append({
                "type": "markdown",
                "description": "Найдено markdown-форматирование",
                "confidence": 0.5,
            })

        return {
            "detected": detected,
            "passages": passages,
        }

    def _generate_warnings(self, result: AntiCheatResult) -> list[str]:
        """Generate human-readable warnings."""
        warnings = []

        if result.template_similarity > 0.3:
            warnings.append(
                "Обнаружены шаблонные фразы. "
                "Рекомендуем писать своими словами."
            )

        if result.ai_generated_probability > 0.5:
            warnings.append(
                "Текст содержит паттерны, характерные для AI-генерации. "
                "Это может быть обнаружено на экзамене."
            )

        if result.copy_paste_detected:
            warnings.append(
                "Обнаружены признаки копирования текста из другого источника."
            )

        if result.suspicious_phrases:
            warnings.append(
                f"Найдено {len(result.suspicious_phrases)} подозрительных фраз. "
                "Попробуйте переформулировать."
            )

        return warnings


# Global singleton
_anti_cheat_service: Optional[AntiCheatService] = None


def get_anti_cheat_service() -> AntiCheatService:
    global _anti_cheat_service
    if _anti_cheat_service is None:
        _anti_cheat_service = AntiCheatService()
    return _anti_cheat_service