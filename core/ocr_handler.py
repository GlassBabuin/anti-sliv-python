"""
OCR Handler — Распознавание рукописного текста через Gemini Vision
Очень качественная реализация для проверки сочинений с фото
"""

import google.generativeai as genai
from PIL import Image
import io
from loguru import logger
from core.gemini_key_manager import get_key_manager


class OCRHandler:
    def __init__(self):
        self.key_manager = get_key_manager()
        self._init_model()

    def _init_model(self):
        api_key = self.key_manager.current_key
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel("gemini-2.5-flash")

    async def extract_text_from_image(self, image_bytes: bytes) -> str:
        """
        Распознаёт рукописный текст с изображения
        Возвращает чистый текст, готовый к проверке
        """
        try:
            image = Image.open(io.BytesIO(image_bytes))

            prompt = """
Ты — эксперт по распознаванию рукописного текста ЕГЭ. 
Аккуратно и точно распознай весь текст с изображения.

Правила:
- Сохраняй оригинальную пунктуацию и знаки препинания
- Не исправляй ошибки автора
- Если слово неразборчиво — пиши [неразборчиво]
- Сохраняй абзацы и структуру

Верни только чистый текст без комментариев.
"""

            response = await self.model.generate_content_async([prompt, image])
            text = response.text.strip()

            logger.info(f"OCR: распознано {len(text)} символов")
            return text

        except Exception as e:
            logger.error(f"OCR Error: {e}")
            raise RuntimeError("Не удалось распознать текст с изображения")


# Глобальный экземпляр
ocr_handler = OCRHandler()
