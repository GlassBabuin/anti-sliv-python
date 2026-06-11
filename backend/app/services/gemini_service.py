"""
Gemini AI Service — essay checking, chat and topic generation with key rotation.
"""

import asyncio
import json
import re
from pathlib import Path

from google import genai
from google.api_core.exceptions import ResourceExhausted
from google.genai import types
from loguru import logger

from app.db.redis import redis_client
from app.models import EssayResult
from app.services.key_manager import RateLimitAllKeysError, get_key_manager

CACHE_TTL = 86400  # 24 hours
MAX_RETRIES = 10  # increased for 503 backoff retries
MAX_OUTPUT_TOKENS = 8192  # increased to prevent JSON truncation


class GeminiService:
    """AI essay checking and tutoring service."""

    def __init__(self):
        from app.config import get_settings

        settings = get_settings()
        self._model = settings.gemini_model or "gemini-2.5-flash"
        self._system_prompt = self._load_prompt("check_essay.txt")
        self._chat_prompt = self._load_prompt("chat_tutor.txt")
        self._feedback_prompt = self._load_prompt("generate_feedback.txt")
        self._key_manager = get_key_manager()

    def _load_prompt(self, filename: str) -> str:
        """Load prompt template from shared/prompts/."""
        paths = [
            Path(__file__).parent.parent / "shared" / "prompts" / filename,
            Path(__file__).parent.parent.parent / "shared" / "prompts" / filename,
            Path("shared") / "prompts" / filename,
        ]
        for path in paths:
            if path.exists():
                return path.read_text(encoding="utf-8")
        logger.warning(f"Prompt file not found: {filename}")
        return ""

    def _load_rubric_text(self, subject: str) -> str:
        rubric_paths = [
            Path(__file__).parent.parent.parent / "shared" / "rubrics" / f"{subject}.json",
            Path("shared") / "rubrics" / f"{subject}.json",
        ]
        for path in rubric_paths:
            if path.exists():
                return path.read_text(encoding="utf-8")
        return ""

    def _create_client(self, api_key: str):
        return genai.Client(api_key=api_key)

    @staticmethod
    def _is_quota_exhausted_error(error: Exception) -> bool:
        text = str(error).lower()
        quota_markers = (
            "quota exceeded",
            "resource_exhausted",
            "perday",
            "per_day",
            "daily",
            "free_tier_requests",
            "limit",
            "billing details",
        )
        return any(marker in text for marker in quota_markers)

    @staticmethod
    def _sanitize_result_dict(data: dict) -> dict:
        """Ensure all fields match the expected types — replace None with defaults."""
        if not isinstance(data, dict):
            return data
        # Top-level score safety
        if data.get("total_score") is None or not isinstance(data.get("total_score"), (int, float)):
            data["total_score"] = 0
        if data.get("max_score") is None or not isinstance(data.get("max_score"), (int, float)):
            data["max_score"] = 22
        for criterion in data.get("criteria", []):
            if criterion.get("comment") is None:
                criterion["comment"] = ""
            if criterion.get("name") is None:
                criterion["name"] = criterion.get("id", "K?")
            if criterion.get("score") is None or not isinstance(criterion.get("score"), (int, float)):
                criterion["score"] = 0
            if criterion.get("max_score") is None or not isinstance(criterion.get("max_score"), (int, float)):
                criterion["max_score"] = 1
        for error in data.get("error_details", []):
            if error.get("type") is None:
                error["type"] = "logic"
            if error.get("text") is None:
                error["text"] = ""
            if error.get("explanation") is None:
                error["explanation"] = ""
            if error.get("correction") is None:
                error["correction"] = ""
        if data.get("motivational_message") is None:
            data["motivational_message"] = ""
        for key in ("strengths", "weaknesses", "recommendations", "error_details", "criteria"):
            if data.get(key) is None:
                data[key] = []
        return data

    @staticmethod
    def _repair_json(text: str) -> dict | None:
        """Attempt to repair truncated or malformed JSON from Gemini.

        Common issues:
        1. Response truncated due to max_output_tokens — missing closing brackets
        2. Unterminated strings — string value cut off mid-sentence
        3. Markdown code block wrappers (```json ... ```)
        """
        text = text.strip()

        # Remove markdown wrappers
        if text.startswith("```"):
            text = re.sub(r"^```\w*\n?", "", text, count=1)
            text = re.sub(r"\n?```\s*$", "", text)
            text = text.strip()

        # Try direct parse
        try:
            return json.loads(text)
        except (json.JSONDecodeError, ValueError):
            pass

        # Strategy: walk backwards from every '}' or ']', close open brackets, try parse
        for i in range(len(text) - 1, max(0, len(text) - 2000), -1):
            if text[i] in ("}", "]"):
                candidate = text[: i + 1]
                open_curly = candidate.count("{") - candidate.count("}")
                open_square = candidate.count("[") - candidate.count("]")
                if open_curly >= 0 and open_square >= 0:
                    candidate += "]" * open_square + "}" * open_curly
                    try:
                        result = json.loads(candidate)
                        # Validate it has minimum expected structure
                        if isinstance(result, dict) and "total_score" in result:
                            return result
                    except (json.JSONDecodeError, ValueError):
                        continue

        # Last resort: regex-extract scores from partial text
        scores_match = re.findall(r'"id"\s*:\s*"(\w+)"[^}]*?"score"\s*:\s*(\d+)', text)
        if scores_match:
            criteria = []
            for cid, score in scores_match:
                criteria.append({
                    "id": cid,
                    "name": cid,
                    "max_score": 3,
                    "score": int(score),
                    "comment": "Оценка восстановлена из частичного ответа.",
                    "quote": None,
                    "suggestion": None,
                })
            return {
                "total_score": sum(c["score"] for c in criteria),
                "max_score": sum(c["max_score"] for c in criteria),
                "criteria": criteria,
                "strengths": ["Ответ был частично усечён"],
                "weaknesses": [],
                "recommendations": ["Попробуйте проверить ещё раз для полного разбора"],
                "error_details": [],
                "motivational_message": "Частичный результат — попробуйте ещё раз для полной проверки.",
            }

        return None

    @staticmethod
    def _is_temporary_overload_error(error: Exception) -> bool:
        text = str(error).lower()
        overload_markers = (
            "high demand",
            "503",
            "unavailable",
            "try again later",
            "retrydelay",
        )
        return any(marker in text for marker in overload_markers)

    async def _generate_content_with_rotation(self, *, contents: str, config: types.GenerateContentConfig):
        api_key = self._key_manager.current_key
        if api_key == "demo-key-placeholder" or not api_key:
            raise RuntimeError("demo-mode")

        last_error: Exception | None = None
        attempts = max(MAX_RETRIES, self._key_manager.available_count())

        for attempt in range(attempts):
            api_key = self._key_manager.current_key
            client = self._create_client(api_key)
            key_index = self._key_manager.current_key_info.index

            try:
                response = await asyncio.to_thread(
                    client.models.generate_content,
                    model=self._model,
                    contents=contents,
                    config=config,
                )
                self._key_manager.increment_requests()
                logger.info(f"Gemini request succeeded on key #{key_index}")
                return response

            except ResourceExhausted as error:
                last_error = error
                if self._is_quota_exhausted_error(error):
                    logger.warning(f"Gemini quota exhausted on key #{key_index}, rotating")
                    try:
                        await self._key_manager.mark_current_exhausted()
                        continue
                    except RateLimitAllKeysError as all_keys_error:
                        raise RuntimeError(
                            "Все Gemini-ключи исчерпали лимит. Попробуйте снова после 03:00 MSK."
                        ) from all_keys_error

                logger.warning(f"Gemini temporary limit on key #{key_index}: {error}")
                try:
                    await self._key_manager.switch_to_next_available(reason="temporary rate limit")
                except RateLimitAllKeysError:
                    pass
                await asyncio.sleep(min(2 + attempt, 6))

            except Exception as error:
                last_error = error
                self._key_manager.increment_errors()

                if self._is_quota_exhausted_error(error):
                    logger.warning(f"Gemini quota exhausted on key #{key_index}, rotating")
                    try:
                        await self._key_manager.mark_current_exhausted()
                        continue
                    except RateLimitAllKeysError as all_keys_error:
                        raise RuntimeError(
                            "Все Gemini-ключи исчерпали лимит. Попробуйте снова после 03:00 MSK."
                        ) from all_keys_error

                if self._is_temporary_overload_error(error):
                    # 503 = model overloaded (NOT key issue) — switching keys is useless.
                    # Use exponential backoff: 5s, 10s, 20s, 30s...
                    backoff = min(5 * (2 ** min(attempt, 3)), 30)
                    logger.warning(
                        f"Gemini 503 overload on key #{key_index} (model-level, not key). "
                        f"Waiting {backoff}s before retry (attempt {attempt + 1}/{attempts}). "
                        f"NOT switching key — same model for all keys."
                    )
                    await asyncio.sleep(backoff)
                    continue

                logger.error(f"Gemini API error on key #{key_index}: {error}")
                if attempt < attempts - 1:
                    try:
                        await self._key_manager.switch_to_next_available(reason="request failure")
                    except RateLimitAllKeysError:
                        pass
                    await asyncio.sleep(min(1 + attempt, 4))

        # If all 503 retries exhausted, check if it was overload
        if last_error and self._is_temporary_overload_error(last_error):
            raise RuntimeError(
                "Gemini временно перегружен (503). Модель сейчас слишком загружена — "
                "попробуйте через 1-2 минуты. Переключение ключей не поможет, так как "
                "это ограничение на стороне Google."
            )

        raise RuntimeError(f"AI check failed after {attempts} attempts: {last_error}")

    async def check_essay(
        self,
        text: str,
        subject: str = "russian",
        essay_type: str = "ege_27",
        topic: str = "",
    ) -> EssayResult:
        """Check an essay against the rubric with key rotation and caching."""
        api_key = self._key_manager.current_key
        if api_key == "demo-key-placeholder" or not api_key:
            logger.warning("Running in demo mode — no real Gemini API key configured")
            return self._get_demo_result(text, subject)

        cache_key = f"essay:{hash((text, subject, essay_type, topic)) % 1000000}:{subject}:{essay_type}"
        try:
            cached = await redis_client.get(cache_key)
            if cached:
                logger.info("Cache hit for essay check")
                return EssayResult.model_validate_json(cached)
        except Exception:
            pass

        # Try subject-specific prompt first, fall back to generic
        subject_prompt = self._load_prompt(f"check_essay_{subject}.txt")
        prompt = subject_prompt if subject_prompt else self._system_prompt

        rubric_text = self._load_rubric_text(subject)
        if rubric_text:
            prompt += f"\n\nРубрика оценивания:\n{rubric_text}"
        prompt += f"\n\nПредмет: {subject}"
        prompt += f"\nТип работы: {essay_type}"
        if topic:
            prompt += f"\nТема сочинения: {topic}"
        prompt += f"\n\nТекст сочинения:\n{text}"

        parse_error: Exception | None = None
        result: EssayResult | None = None

        for parse_attempt in range(3):
            attempt_prompt = prompt
            if parse_attempt:
                attempt_prompt += (
                    "\n\nВАЖНО: предыдущий ответ был невалидным JSON. "
                    "Сейчас верни более короткие comments и suggestions. "
                    "Никакого текста вне JSON. Никаких переносов внутри строк без экранирования."
                )

            response = await self._generate_content_with_rotation(
                contents=attempt_prompt,
                config=types.GenerateContentConfig(
                    temperature=0.2,
                    max_output_tokens=MAX_OUTPUT_TOKENS,
                    response_mime_type="application/json",
                ),
            )

            try:
                result_data = json.loads(response.text)
                self._sanitize_result_dict(result_data)
                result = EssayResult(**result_data)
                break
            except Exception as error:
                parse_error = error
                raw = response.text if hasattr(response, "text") else str(response)
                logger.warning(
                    f"Direct JSON parse failed (attempt {parse_attempt + 1}): {error}. "
                    f"Attempting repair..."
                )

                # Try to repair the broken JSON
                repaired = self._repair_json(raw)
                if repaired:
                    try:
                        self._sanitize_result_dict(repaired)
                        result = EssayResult(**repaired)
                        logger.info(f"JSON repair succeeded on attempt {parse_attempt + 1}")
                        break
                    except Exception as repair_error:
                        parse_error = repair_error
                        logger.warning(f"Repaired JSON still invalid: {repair_error}")

                logger.error(
                    f"JSON parse failed (attempt {parse_attempt + 1}): {error}; "
                    f"body={raw[:500]}..."
                )

        if result is None:
            raise RuntimeError("Gemini вернул невалидный JSON для результата проверки.") from parse_error

        try:
            await redis_client.setex(cache_key, CACHE_TTL, result.model_dump_json())
        except Exception:
            pass

        logger.info(f"Essay checked: score={result.total_score}/{result.max_score}")
        return result

    async def chat_ask(self, question: str, context: dict, history: list | None = None) -> str:
        """AI tutor chat with conversation history for context continuity."""
        api_key = self._key_manager.current_key
        if api_key == "demo-key-placeholder" or not api_key:
            return self._get_demo_chat_response(question, context, history)

        # Build conversation-aware prompt
        history_text = ""
        if history and len(history) > 0:
            history_text = "\n\n=== ИСТОРИЯ РАЗГОВОРА ===\n"
            for msg in history[-10:]:  # Last 10 messages
                role_label = "Ученик" if msg.get("role") == "user" else "Репетитор"
                history_text += f"{role_label}: {msg.get('content', '')}\n"
            history_text += "\n(Продолжи разговор, учитывая историю выше)\n"

        context_text = ""
        if context:
            # Only include key info, not the full huge JSON
            summary = {}
            if "total_score" in context:
                summary["total_score"] = context["total_score"]
            if "max_score" in context:
                summary["max_score"] = context["max_score"]
            if "criteria" in context and isinstance(context["criteria"], list):
                summary["criteria"] = [
                    {"id": c.get("id"), "name": c.get("name"), "score": c.get("score"), "max_score": c.get("max_score")}
                    for c in context["criteria"][:10]
                ]
            if "strengths" in context:
                summary["strengths"] = context["strengths"][:3]
            if "weaknesses" in context:
                summary["weaknesses"] = context["weaknesses"][:3]
            context_text = f"\n\n=== КОНТЕКСТ ПОСЛЕДНЕЙ ПРОВЕРКИ ===\n{json.dumps(summary, ensure_ascii=False)}\n"

        prompt = (
            f"{self._chat_prompt}\n"
            f"{context_text}\n"
            f"{history_text}\n"
            f"Ученик: {question}\n\n"
            f"Репетитор:"
        )

        response = await self._generate_content_with_rotation(
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.7,
                max_output_tokens=2048,
            ),
        )
        return response.text

    async def generate_topics(self, subject: str, difficulty: str, count: int = 5) -> list:
        """Generate realistic EGE essay topics."""
        prompt = (
            f"Сгенерируй {count} тем для сочинения ЕГЭ по предмету '{subject}', "
            f"уровень сложности: {difficulty}. "
            f"Формат: JSON массив объектов {{topic: str, text_snippet: str, hints: list[str]}}. "
            f"Темы должны быть реалистичными, в стиле ФИПИ."
        )

        api_key = self._key_manager.current_key
        if api_key == "demo-key-placeholder" or not api_key:
            from app.services.topic_generator import generate_topics as fallback_generate_topics
            return fallback_generate_topics(count=count, difficulty=difficulty)

        response = await self._generate_content_with_rotation(
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.8,
                max_output_tokens=4096,
                response_mime_type="application/json",
            ),
        )
        return json.loads(response.text)

    # ------------------------------------------------------------------
    # Demo mode (when no Gemini API key is configured)
    # ------------------------------------------------------------------

    def _get_demo_result(self, text: str, subject: str) -> EssayResult:
        """Return a demo result for local development without API key."""
        import hashlib
        import random

        seed = int(hashlib.md5(text[:100].encode()).hexdigest()[:8], 16)

        def deterministic_score(max_score: int, base_seed: int, criterion_index: int) -> int:
            generator = random.Random(base_seed + criterion_index * 7)
            weights = [0.05, 0.1, 0.15, 0.2, 0.2, 0.15, 0.1, 0.05][: max_score + 1]
            total = sum(weights)
            weights = [weight / total for weight in weights]
            return generator.choices(range(max_score + 1), weights=weights, k=1)[0]

        rubric_text = self._load_rubric_text(subject)
        rubric_data = json.loads(rubric_text) if rubric_text else {}
        criteria_list = rubric_data.get(
            "criteria",
            [
                {"id": f"K{i + 1}", "name_ru": f"Критерий {i + 1}", "max_score": [1, 3, 1, 2, 2, 1, 3, 3, 3, 3][i]}
                for i in range(10)
            ],
        )

        criteria_results = []
        total_score = 0
        for index, criterion in enumerate(criteria_list):
            score = deterministic_score(criterion["max_score"], seed, index)
            total_score += score
            if score < criterion["max_score"]:
                comment = f"Есть замечания по критерию {criterion.get('name_ru', criterion['id'])}."
                suggestion = "Рекомендуется обратить внимание на этот критерий при следующей проверке."
            else:
                comment = f"Критерий {criterion.get('name_ru', criterion['id'])} выполнен полностью."
                suggestion = "Критерий закрыт уверенно."

            criteria_results.append(
                {
                    "id": criterion["id"],
                    "name": criterion.get("name_ru", criterion["id"]),
                    "max_score": criterion["max_score"],
                    "score": score,
                    "comment": comment,
                    "quote": None,
                    "suggestion": suggestion,
                }
            )

        max_total = sum(item["max_score"] for item in criteria_list)
        error_details = []
        if total_score < max_total:
            error_details.append(
                {
                    "type": "logic",
                    "text": "Необходимо улучшить аргументацию",
                    "explanation": "Аргументы недостаточно связаны с позицией автора",
                    "correction": "Добавьте прямую связь между вашим аргументом и позицией автора",
                }
            )

        return EssayResult(
            total_score=total_score,
            max_score=max_total,
            criteria=criteria_results,
            strengths=["Хорошая структура сочинения", "Чёткая формулировка проблемы"],
            weaknesses=["Недостаточная аргументация", "Есть речевые ошибки"],
            recommendations=[
                "Добавьте больше примеров из литературы для обоснования позиции",
                "Обратите внимание на пунктуацию в сложных предложениях",
                "Проверьте речевые нормы в 3-м и 5-м абзацах",
            ],
            error_details=error_details,
            motivational_message="Хорошая база уже есть. Следующий шаг — усилить аргументацию и точность формулировок.",
        )

    def _get_demo_chat_response(self, question: str, context: dict, history: list | None = None) -> str:
        """Return a demo chat response for local development without API key."""
        import random

        q = question.lower()

        # Context-aware demo responses
        if "к2" in q or "комментарий" in q:
            return "К2 — комментарий к проблеме, макс. 5 баллов. Нужно: 2 примера-иллюстрации из текста + пояснения + смысловая связь между ними. Без всех трёх элементов баллы снижают. Покажи свой комментарий — разберём, чего не хватает?"
        if "к1" in q or "проблем" in q:
            return "К1 — формулировка проблемы (1 балл). Проблема должна быть сформулирована чётко, в 1-2 предложениях. Используй конструкцию «Автор поднимает проблему…» или «В тексте рассматривается проблема…». Какая проблема в твоём тексте?"
        if "к4" in q or "аргумент" in q:
            return "К4 — отношение к позиции автора (макс. 3 балла). Нужно: 1) выразить согласие/несогласие, 2) обосновать аргументом из литературы, истории или науки. Аргумент из жизни — максимум 1 балл. Какой аргумент ты используешь?"
        if "орфограф" in q or "написани" in q:
            return "Частые орфографические ошибки в ЕГЭ: НЕ с разными частями речи, Н/НН в суффиксах, чередующиеся гласные в корне, правописание приставок ПРЕ-/ПРИ-. Какое правило тебя интересует — разберём с примерами!"
        if "структур" in q or "план" in q or "как писать" in q or "как написать" in q:
            return "Структура сочинения ЕГЭ (5 абзацев):\n1. Формулировка проблемы (1-2 предложения)\n2. Комментарий: пример 1 → пояснение → пример 2 → пояснение → связь\n3. Позиция автора\n4. Собственная позиция + аргумент из литературы/истории\n5. Вывод (1-2 предложения)\n\nС каким пунктом нужна помощь?"
        if "литератур" in q or "произведени" in q or "книг" in q:
            return "Для аргументации К4 лучше всего подходят классические произведения из школьной программы. Какой период/тему ты изучаете сейчас? Подскажу подходящие произведения и конкретные эпизоды для аргумента."

        # Default context-aware responses
        responses = [
            "Хороший вопрос! Давай разберёмся. Уточни: тебе нужно объяснить правило, помочь с сочинением или разобрать конкретную ошибку?",
            "Слушай, давай по порядку. Сначала определим, в чём основная сложность — в содержании (аргументы, структура) или в грамотности (орфография, пунктуация)?",
            "Разберём это! Если коротко: каждый критерий ФИПИ оценивает отдельный навык. Какой критерий или тема тебя интересует — расскажу подробно с примерами.",
            "Давай я объясню простым языком. Что именно непонятно — формулировка проблемы, комментарий, аргументация или грамотность?",
            "Отличный вопрос для подготовки! Могу помочь с любым аспектом сочинения: от выбора проблемы до проверки орфографии. Что разбираем?",
        ]
        return random.choice(responses)
