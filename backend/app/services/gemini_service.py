"""
Gemini AI Service — Essay checking with key rotation.
"""

import json
import asyncio
import os
import google.genai
from pathlib import Path
from google import genai
from google.genai import types
from google.genai.errors import APIError
from loguru import logger


class ResourceExhausted(Exception):
    """Raised when Gemini returns 429 (rate limit / quota exhausted)."""

    def __init__(self, message: str = ""):
        super().__init__(message)


def _is_rate_limit_error(error: APIError) -> bool:
    """Check if a google-genai APIError is a 429 rate limit error."""
    return getattr(error, "code", None) == 429 or getattr(error, "status_code", None) == 429

from app.services.key_manager import get_key_manager, RateLimitAllKeysError
from app.models import EssayResult
from app.db.redis import redis_client


GEMINI_MODEL = "gemini-2.5-flash"
CACHE_TTL = 86400  # 24 hours
MAX_RETRIES = 3


class GeminiService:
    """AI essay checking and tutoring service."""

    def __init__(self):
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

    def _create_client(self, api_key: str):
        return genai.Client(api_key=api_key)

    @staticmethod
    def _generate_sync(client, **kwargs):
        """Call generate_content, converting 429 APIError to ResourceExhausted."""
        try:
            return client.models.generate_content(**kwargs)
        except APIError as e:
            if _is_rate_limit_error(e):
                raise ResourceExhausted(str(e)) from e
            raise

    async def check_essay(self, text: str, subject: str = "russian") -> EssayResult:
        """Check an essay against FIPI criteria with key rotation and caching."""

        # Check if we have a real API key
        api_key = self._key_manager.current_key
        if api_key == "demo-key-placeholder" or not api_key:
            logger.warning("Running in demo mode — no real Gemini API key configured")
            return self._get_demo_result(text, subject)

        # 1. Check cache
        cache_key = f"essay:{hash(text) % 1000000}"
        try:
            cached = await redis_client.get(cache_key)
            if cached:
                logger.info("Cache hit for essay check")
                return EssayResult.model_validate_json(cached)
        except Exception:
            pass  # Redis not available, continue without cache

        # 2. Build prompt
        rubric_path = Path(__file__).parent.parent.parent / "shared" / "rubrics" / f"{subject}.json"
        rubric_text = ""
        if rubric_path.exists():
            rubric_text = f"\n\nРубрика оценивания:\n{rubric_path.read_text(encoding='utf-8')}"

        prompt = f"{self._system_prompt}{rubric_text}\n\nТекст сочинения:\n{text}"

        # 3. Try with key rotation
        last_error = None
        for attempt in range(MAX_RETRIES):
            api_key = self._key_manager.current_key
            client = self._create_client(api_key)

            try:
                response = await asyncio.to_thread(
                    self._generate_sync,
                    client,
                    model=GEMINI_MODEL,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.3,
                        max_output_tokens=4096,
                        response_mime_type="application/json",
                    ),
                )

                # Success
                self._key_manager.increment_requests()
                result_data = json.loads(response.text)
                result = EssayResult(**result_data)

                # Cache
                try:
                    await redis_client.setex(cache_key, CACHE_TTL, result.model_dump_json())
                except Exception:
                    pass  # Redis not available

                logger.info(
                    f"Essay checked: score={result.total_score}/{result.max_score} "
                    f"(key #{self._key_manager.current_key_info.index})"
                )
                return result

            except ResourceExhausted as e:
                error_details = str(e).lower()
                if "per_day" in error_details or "daily" in error_details:
                    try:
                        await self._key_manager.mark_current_exhausted()
                        logger.warning(f"Key exhausted, rotated. Attempt {attempt + 1}")
                    except RateLimitAllKeysError:
                        raise RuntimeError(
                            "All API keys exhausted. Try again after 03:00 MSK."
                        )
                else:
                    logger.warning(f"RPM limit hit. Waiting 60s. Attempt {attempt + 1}")
                    await asyncio.sleep(60)

            except json.JSONDecodeError as e:
                logger.error(f"Invalid JSON from Gemini: {e}")
                last_error = e
                if attempt < MAX_RETRIES - 1:
                    await asyncio.sleep(1)
                continue

            except Exception as e:
                self._key_manager.increment_errors()
                logger.error(f"Gemini API error (attempt {attempt + 1}): {e}")
                last_error = e
                if attempt < MAX_RETRIES - 1:
                    await asyncio.sleep(2 ** attempt)

        raise RuntimeError(f"AI check failed after {MAX_RETRIES} attempts: {last_error}")

    async def chat_ask(self, question: str, context: dict) -> str:
        """Socratic AI tutor chat."""
        api_key = self._key_manager.current_key
        if api_key == "demo-key-placeholder" or not api_key:
            return self._get_demo_chat_response(question, context)

        prompt = (
            f"{self._chat_prompt}\n\n"
            f"Контекст проверки: {json.dumps(context, ensure_ascii=False)}\n\n"
            f"Вопрос ученика: {question}"
        )

        client = self._create_client(api_key)

        try:
            response = await asyncio.to_thread(
                self._generate_sync,
                client,
                model=GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.7,
                    max_output_tokens=2048,
                ),
            )
            self._key_manager.increment_requests()
            return response.text
        except ResourceExhausted:
            await self._key_manager.mark_current_exhausted()
            api_key = self._key_manager.current_key
            client = self._create_client(api_key)
            response = await asyncio.to_thread(
                self._generate_sync,
                client,
                model=GEMINI_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.7,
                    max_output_tokens=2048,
                ),
            )
            self._key_manager.increment_requests()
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
        client = self._create_client(api_key)

        response = await asyncio.to_thread(
            self._generate_sync,
            client,
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.8,
                max_output_tokens=4096,
                response_mime_type="application/json",
            ),
        )
        self._key_manager.increment_requests()
        return json.loads(response.text)

    # ------------------------------------------------------------------
    # Demo mode (when no Gemini API key is configured)
    # ------------------------------------------------------------------

    def _get_demo_result(self, text: str, subject: str) -> EssayResult:
        """Return a demo result for local development without API key."""
        import hashlib

        seed = int(hashlib.md5(text[:100].encode()).hexdigest()[:8], 16)

        def deterministic_score(max_s: int, seed: int, criterion_idx: int) -> int:
            """Generate a deterministic but varied score."""
            import random
            r = random.Random(seed + criterion_idx * 7)
            # Weight towards higher scores for demo purposes
            weights = [0.05, 0.1, 0.15, 0.2, 0.2, 0.15, 0.1, 0.05]
            weights = weights[:max_s + 1]
            total = sum(weights)
            weights = [w / total for w in weights]
            return r.choices(range(max_s + 1), weights=weights, k=1)[0]

        rubric_path = Path(__file__).parent.parent.parent / "shared" / "rubrics" / f"{subject}.json"
        rubric_data = {}
        if rubric_path.exists():
            rubric_data = json.loads(rubric_path.read_text(encoding="utf-8"))

        criteria_list = rubric_data.get("criteria", [
            {"id": f"K{i+1}", "name_ru": f"Критерий {i+1}", "max_score": [1,3,1,2,2,1,3,3,3,3][i]}
            for i in range(10)
        ])

        criteria_results = []
        total_score = 0
        for idx, c in enumerate(criteria_list):
            score = deterministic_score(c["max_score"], seed, idx)
            total_score += score

            comment = ""
            suggestion = ""
            if score < c["max_score"]:
                comment = f"Есть замечания по критерию {c.get('name_ru', c['id'])}."
                suggestion = "Рекомендуется обратить внимание на этот критерий при следующей проверке."
            else:
                comment = f"Критерий {c.get('name_ru', c['id'])} выполнен полностью."
                suggestion = "Отличная работа!"

            criteria_results.append({
                "id": c["id"],
                "name": c.get("name_ru", c["id"]),
                "max_score": c["max_score"],
                "score": score,
                "comment": comment,
                "quote": None,
                "suggestion": suggestion,
            })

        max_total = sum(c["max_score"] for c in criteria_list)

        # Generate some demo error details
        error_details = []
        if total_score < max_total:
            error_details.append({
                "type": "logic",
                "text": "Необходимо улучшить аргументацию",
                "explanation": "Аргументы недостаточно связаны с позицией автора",
                "correction": "Добавьте прямую связь между вашим аргументом и позицией автора",
            })

        return EssayResult(
            total_score=total_score,
            max_score=max_total,
            criteria=[EssayResult.__annotations__["criteria"].__args__[0](**c) for c in criteria_results] if hasattr(EssayResult, '__annotations__') else criteria_results,
            strengths=["Хорошая структура сочинения", "Чёткая формулировка проблемы"],
            weaknesses=["Недостаточная аргументация", "Есть речевые ошибки"],
            recommendations=[
                "Добавьте больше примеров из литературы для обоснования позиции",
                "Обратите внимание на пунктуацию в сложных предложениях",
                "Проверьте речевые нормы в 3-м и 5-м абзацах",
            ],
            error_details=error_details,
            motivational_message="Хорошая работа! Продолжайте практиковаться — вы на правильном пути к высокому баллу!",
        )

    def _get_demo_chat_response(self, question: str, context: dict) -> str:
        """Return a demo chat response for local development without API key."""
        responses = [
            "Хороший вопрос! Давай разберёмся вместе. Что ты думаешь об этом?",
            "Попробуй посмотреть на это с другой стороны. Какие аргументы ты можешь привести?",
            "Ты на правильном пути! Подумай, как связать это с позицией автора текста.",
            "Отличная мысль! А можешь привести пример из литературного произведения?",
            "Давай посмотрим на структуру твоего ответа. Все ли части сочинения присутствуют?",
        ]
        import random
        return random.choice(responses)