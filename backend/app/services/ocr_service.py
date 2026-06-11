"""
OCR Service — Handwritten text recognition using Gemini Vision API.
Supports up to 3 pages per check, compiles into single text.
"""

import asyncio
import base64
import io
import json
from pathlib import Path
from typing import Optional
from dataclasses import dataclass, field

from loguru import logger
from PIL import Image


@dataclass
class OCRResult:
    """Complete OCR result for one or more pages."""
    full_text: str
    page_count: int = 0
    avg_confidence: float = 0.0  # 0.0 - 1.0
    quality_report: str = ""     # Human-readable quality assessment
    warnings: list[str] = field(default_factory=list)
    pages: list[dict] = field(default_factory=list)  # Per-page info


class OCRService:
    """
    OCR using Gemini Vision for handwritten Russian text.
    
    Why Gemini instead of Tesseract:
    - Gemini understands handwriting (including messy cursive)
    - Recognizes punctuation, capital letters, paragraph breaks
    - Handles rotated/skewed photos
    - Works with lined notebook paper
    - Understands context (fixes ambiguous characters using word context)
    """

    def __init__(self):
        self._gemini_service = None
        self._pil_available = False
        self._check_dependencies()

    def _check_dependencies(self):
        try:
            from PIL import Image  # noqa
            self._pil_available = True
            logger.info("PIL available for image preprocessing")
        except ImportError:
            logger.warning("PIL not available — image validation limited")

    def _get_gemini_service(self):
        if self._gemini_service is None:
            from app.services.gemini_service import GeminiService
            self._gemini_service = GeminiService()
        return self._gemini_service

    def _validate_and_prepare_image(self, image_data: bytes) -> tuple[bytes, str]:
        """
        Validate image, resize if too large, convert to JPEG if needed.
        Returns (processed_image_bytes, mime_type).
        """
        img = Image.open(io.BytesIO(image_data))
        
        # Validate format (img.format can be None when loading from bytes)
        if img.format is not None and img.format not in ("JPEG", "PNG", "WEBP", "BMP", "GIF", "HEIC"):
            # Try to convert to JPEG
            img = img.convert("RGB")
        
        # Resize if too large (Gemini limit ~20MB, but smaller = faster)
        max_dim = 2048
        if max(img.width, img.height) > max_dim:
            ratio = max_dim / max(img.width, img.height)
            new_w = int(img.width * ratio)
            new_h = int(img.height * ratio)
            img = img.resize((new_w, new_h), Image.LANCZOS)
            logger.info(f"Resized image from {img.width}x{img.height} to {new_w}x{new_h}")
        
        # Convert to RGB if needed
        if img.mode != "RGB":
            img = img.convert("RGB")
        
        # Save as JPEG
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=92)
        return buf.getvalue(), "image/jpeg"

    async def process_image(
        self,
        image_data: bytes,
        language: str = "rus",
    ) -> OCRResult:
        """Process a single image and extract handwritten text."""
        return await self.process_images([image_data], language)

    async def process_images(
        self,
        images: list[bytes],
        language: str = "rus",
    ) -> OCRResult:
        """
        Process up to 3 images and compile into single text.
        
        Pipeline:
        1. Validate & prepare each image
        2. Send to Gemini Vision with strict OCR prompt
        3. Compile pages into single text
        4. Assess OCR quality
        """
        if not images:
            return OCRResult(
                full_text="",
                warnings=["Нет изображений для распознавания"],
            )

        if len(images) > 3:
            images = images[:3]
            logger.warning(f"Truncated to 3 images (got {len(images)})")

        result = OCRResult(full_text="", page_count=len(images))
        gemini = self._get_gemini_service()

        all_texts = []
        all_confidences = []

        for page_idx, img_data in enumerate(images):
            try:
                processed_data, mime_type = self._validate_and_prepare_image(img_data)
            except Exception as e:
                logger.error(f"Invalid image #{page_idx + 1}: {e}")
                result.pages.append({
                    "page": page_idx + 1,
                    "text": "",
                    "confidence": 0.0,
                    "status": "error",
                    "error": str(e),
                })
                result.warnings.append(f"Страница {page_idx + 1}: не удалось обработать изображение")
                continue

            page_text = await self._recognize_page(
                gemini=gemini,
                image_data=processed_data,
                mime_type=mime_type,
                page_number=page_idx + 1,
                total_pages=len(images),
                language=language,
            )

            if page_text:
                all_texts.append(page_text)
                # Gemini doesn't give per-word confidence, but we can estimate
                page_info = {
                    "page": page_idx + 1,
                    "text": page_text,
                    "chars": len(page_text),
                    "words": len(page_text.split()),
                    "status": "ok",
                }
                result.pages.append(page_info)
            else:
                result.pages.append({
                    "page": page_idx + 1,
                    "text": "",
                    "chars": 0,
                    "words": 0,
                    "status": "empty",
                })
                result.warnings.append(
                    f"Страница {page_idx + 1}: не удалось распознать текст. "
                    "Убедитесь, что фото чёткое и текст хорошо виден."
                )

        # Compile full text
        result.full_text = "\n\n".join(all_texts)

        # Quality assessment
        result.quality_report, result.avg_confidence = self._assess_quality(
            result.full_text, result.pages, result.warnings
        )

        logger.info(
            f"OCR completed: {len(images)} pages, "
            f"{len(result.full_text)} chars, "
            f"confidence={result.avg_confidence:.0%}"
        )

        return result

    async def _recognize_page(
        self,
        gemini,
        image_data: bytes,
        mime_type: str,
        page_number: int,
        total_pages: int,
        language: str,
    ) -> str:
        """Send one page image to Gemini Vision for text recognition."""

        from google import genai
        from google.genai import types

        lang_name = "русском" if language == "rus" else "Russian"
        
        prompt = (
            f"Ты — сверхточная система распознавания рукописного текста (OCR). "
            f"Это страница {page_number} из {total_pages}.\n\n"
            f"ЗАДАЧА: Распознай ВЕСЬ рукописный текст на этом изображении.\n\n"
            f"ПРАВИЛА (ОБЯЗАТЕЛЬНО):\n"
            f"1. Перепиши текст ТОЧНО так, как написано от руки — со всеми ошибками, опечатками, "
            f"неправильными заглавными/строчными буквами, пропущенными запятыми, орфографическими ошибками.\n"
            f"2. НЕ исправляй ошибки! Если написано «првда» — пиши «првда», а не «правда».\n"
            f"3. Сохраняй ВСЕ знаки препинания точно так, как написано (запятые, точки, тире, двоеточия, кавычки).\n"
            f"4. Сохраняй заглавные/строчные буквы точно так, как написано. Если слово написано с большой буквы — пиши с большой.\n"
            f"5. Сохраняй абзацы и деление на строки. Новый абзац = пустая строка.\n"
            f"6. Если текст написан на {lang_name} языке — распознавай на {lang_name}.\n"
            f"7. Игнорируй линии тетради, поля, номера страниц, помарки на полях.\n"
            f"8. Если часть текста неразборчива — напиши [?] на этом месте.\n"
            f"9. Верни ТОЛЬКО распознанный текст. Никаких комментариев, пояснений или JSON.\n"
            f"10. НЕ добавляй ничего от себя — только то, что видишь на фото."
        )

        config = types.GenerateContentConfig(
            temperature=0.0,
            max_output_tokens=4096,
        )

        contents = types.Content(
            parts=[
                types.Part.from_text(text=prompt),
                types.Part.from_bytes(data=image_data, mime_type=mime_type),
            ]
        )

        max_retries = 3
        last_error = None

        for attempt in range(max_retries):
            api_key = gemini._key_manager.current_key
            if api_key == "demo-key-placeholder" or not api_key:
                logger.warning("OCR: no API key available (demo mode)")
                return ""

            try:
                client = genai.Client(api_key=api_key)
                response = await asyncio.to_thread(
                    client.models.generate_content,
                    model=gemini._model,
                    contents=contents,
                    config=config,
                )
                gemini._key_manager.increment_requests()

                text = response.text.strip() if response.text else ""
                logger.info(f"Page {page_number} OCR: {len(text)} chars recognized")
                return text

            except Exception as e:
                last_error = e
                error_text = str(e).lower()
                logger.warning(
                    f"OCR page {page_number} attempt {attempt + 1}/{max_retries} failed: {e}"
                )

                # Quota exhausted → rotate key
                if any(m in error_text for m in (
                    "quota exceeded", "resource_exhausted", "perday", "daily", "limit",
                )):
                    try:
                        await gemini._key_manager.mark_current_exhausted()
                    except Exception:
                        logger.error("OCR: all keys exhausted")
                        return ""
                    continue

                # Temporary overload (503) → backoff
                if any(m in error_text for m in ("503", "unavailable", "overloaded", "try again")):
                    backoff = 3 * (attempt + 1)
                    logger.warning(f"OCR: 503 overload, waiting {backoff}s")
                    await asyncio.sleep(backoff)
                    continue

                # Other error → try next key
                try:
                    await gemini._key_manager.switch_to_next_available(reason="ocr error")
                except Exception:
                    pass
                await asyncio.sleep(1 + attempt)

        logger.error(f"Gemini Vision OCR failed for page {page_number} after {max_retries} attempts: {last_error}")
        return ""

    def _assess_quality(
        self,
        full_text: str,
        pages: list[dict],
        warnings: list[str],
    ) -> tuple[str, float]:
        """
        Assess OCR quality based on heuristics.
        Returns (quality_report_string, confidence_0_to_1).
        """
        if not full_text:
            return "Текст не распознан.", 0.0

        word_count = len(full_text.split())
        char_count = len(full_text)
        unreadable_count = full_text.count("[?]")
        has_paragraphs = "\n\n" in full_text or "\n" in full_text
        pages_ok = sum(1 for p in pages if p.get("status") == "ok")

        # Score components
        score = 0.0

        # Text length (more = better, up to a point)
        if word_count >= 150:
            score += 0.3
        elif word_count >= 80:
            score += 0.2
        elif word_count >= 30:
            score += 0.1

        # Page recognition success
        if pages_ok == len(pages):
            score += 0.25
        elif pages_ok > 0:
            score += 0.15

        # Low unreadable fragments
        if unreadable_count == 0:
            score += 0.2
        elif unreadable_count <= 3:
            score += 0.1

        # Has paragraph structure
        if has_paragraphs:
            score += 0.15

        # No warnings
        if not warnings:
            score += 0.1

        score = min(1.0, score)

        # Generate report
        if score >= 0.8:
            report = (
                f"Отличное распознавание ({word_count} слов, {pages_ok}/{len(pages)} стр.). "
                f"Текст распознан с высоким качеством."
            )
        elif score >= 0.6:
            report = (
                f"Хорошее распознавание ({word_count} слов, {pages_ok}/{len(pages)} стр.). "
                f"Могут быть мелкие неточности — проверьте результат."
            )
        elif score >= 0.4:
            report = (
                f"Среднее распознавание ({word_count} слов, {pages_ok}/{len(pages)} стр.). "
                f"Рекомендуем перепроверить текст перед отправкой на проверку."
            )
        else:
            report = (
                f"Слабое распознавание ({word_count} слов, {pages_ok}/{len(pages)} стр.). "
                f"Советуем переснять фото с лучшим освещением и без теней."
            )

        if unreadable_count > 0:
            report += f" Неразборчивых фрагментов: {unreadable_count}."

        return report, score


# Global singleton
_ocr_service: Optional[OCRService] = None


def get_ocr_service() -> OCRService:
    """Get or create the global OCR service instance."""
    global _ocr_service
    if _ocr_service is None:
        _ocr_service = OCRService()
    return _ocr_service
