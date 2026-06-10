"""
AI-Coach с поддержкой прокси (для обхода гео-ограничений)
"""

import google.generativeai as genai
from core.gemini_key_manager import get_key_manager
from core.proxy_integration import proxy_client
from loguru import logger
from typing import List, Dict


class AICoach:
    def __init__(self):
        self.key_manager = get_key_manager()
        self._init_model()
        self.history: List[Dict] = []

    def _init_model(self):
        api_key = self.key_manager.current_key
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            generation_config={"temperature": 0.4}
        )
        self.chat = self.model.start_chat(history=[])

    async def ask(self, question: str, context: str = "") -> str:
        system_prompt = f"""
Ты — опытный репетитор ЕГЭ по русскому языку с 15-летним стажем. 
Отвечай конкретно, с примерами из критериев ФИПИ.

Контекст сочинения (если есть):
{context}

Вопрос пользователя:
"""

        try:
            # Пытаемся получить прокси
            proxy = await proxy_client.get_best_proxy()
            if proxy:
                logger.info(f"AI Coach → через прокси")

            response = self.chat.send_message(system_prompt + question)
            answer = response.text.strip()
            self.history.append({"role": "user", "content": question})
            self.history.append({"role": "assistant", "content": answer})
            return answer

        except Exception as e:
            logger.error(f"AI Coach error: {e}")
            if "location" in str(e).lower():
                return "⚠️ Gemini заблокировал запрос из-за региона. Нужен рабочий прокси."
            return "Произошла ошибка. Попробуйте переформулировать вопрос."


_coach_instance = None


def get_coach():
    global _coach_instance
    if _coach_instance is None:
        _coach_instance = AICoach()
    return _coach_instance
