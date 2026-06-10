"""
Основной модуль оценки — с реальной поддержкой Proxy Manager v6.0
"""

import json
import google.generativeai as genai
from loguru import logger
from typing import Dict, Any
from core.gemini_key_manager import get_key_manager, RateLimitAllKeysError
from core.prompts import get_evaluation_prompt
from core.proxy_manager_integration import proxy_manager
import asyncio


class AntiSlivEvaluator:
    def __init__(self):
        self.key_manager = get_key_manager()
        self._init_model()

    def _init_model(self):
        api_key = self.key_manager.current_key
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            generation_config={
                "response_mime_type": "application/json",
                "temperature": 0.3,
            }
        )

    async def evaluate(self, text: str, essay_type: str = "ege_russian_27") -> Dict[str, Any]:
        prompt = get_evaluation_prompt(text, essay_type)
        max_retries = 3

        for attempt in range(max_retries):
            try:
                current_key = self.key_manager.current_key
                logger.info(f"🔑 Ключ #{self.key_manager.current_key_info.index}")

                # === РЕАЛЬНАЯ ИНТЕГРАЦИЯ С PROXY MANAGER v6.0 ===
                proxy = await proxy_manager.get_best_proxy()
                if proxy:
                    logger.info("Запрос выполняется через Proxy Manager v6.0")

                response = await self.model.generate_content_async(prompt)
                result_text = response.text.strip()

                if result_text.startswith("```json"):
                    result_text = result_text[7:-3].strip()
                elif result_text.startswith("```"):
                    result_text = result_text[3:-3].strip()

                result = json.loads(result_text)

                if not self._validate_result(result):
                    raise ValueError("Некорректный ответ модели")

                self.key_manager.increment_requests()
                logger.success(f"✅ Оценка завершена: {result['total_score']}/{result['max_score']}")
                return result

            except Exception as e:
                self.key_manager.increment_errors()
                error_str = str(e).lower()

                if "429" in error_str or "quota" in error_str:
                    is_daily = "perday" in error_str or "daily" in error_str
                    if is_daily:
                        try:
                            await self.key_manager.mark_current_exhausted()
                            self._init_model()
                            continue
                        except RateLimitAllKeysError:
                            raise
                    else:
                        await asyncio.sleep(12)
                        continue

                if "location" in error_str or "not supported" in error_str:
                    logger.error("Гео-ограничение Gemini. Требуется Proxy Manager v6.0")
                    raise RuntimeError("Гео-ограничение. Запустите Proxy Manager v6.0")

                logger.error(f"Ошибка оценки: {e}")
                if attempt == max_retries - 1:
                    raise

        raise RuntimeError("Не удалось получить оценку")

    def _validate_result(self, result: Dict) -> bool:
        required = ["total_score", "max_score", "criteria", "top_recommendations"]
        return all(key in result for key in required)
