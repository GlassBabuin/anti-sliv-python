"""
OCR Service — Handwritten text recognition for essay photos.
Uses Tesseract + OpenCV preprocessing for Russian text.
"""

import asyncio
import io
import os
from pathlib import Path
from typing import Optional
from dataclasses import dataclass, field

import numpy as np
from loguru import logger
from PIL import Image, ImageEnhance, ImageFilter


@dataclass
class OCRRegion:
    """A recognized region with confidence score."""
    text: str
    confidence: float  # 0.0 - 1.0
    bbox: tuple[int, int, int, int]  # (x, y, w, h)


@dataclass
class OCRResult:
    """Complete OCR result."""
    full_text: str
    regions: list[OCRRegion] = field(default_factory=list)
    avg_confidence: float = 0.0
    image_width: int = 0
    image_height: int = 0
    warnings: list[str] = field(default_factory=list)


class OCRService:
    """
    Optical Character Recognition service for handwritten Russian essays.
    
    Pipeline:
    1. Load and validate image
    2. Preprocess (grayscale, binarize, deskew, denoise)
    3. Recognize with Tesseract
    4. Post-process (confidence check, spell correction hints)
    5. Return structured result
    """

    def __init__(self):
        self._tesseract_available = False
        self._cv2_available = False
        self._check_dependencies()

    def _check_dependencies(self):
        """Check if required system libraries are available."""
        try:
            import pytesseract
            pytesseract.get_tesseract_version()
            self._tesseract_available = True
            logger.info("Tesseract OCR is available")
        except Exception as e:
            logger.warning(f"Tesseract OCR not available: {e}")

        try:
            import cv2
            self._cv2_available = True
            logger.info("OpenCV is available for preprocessing")
        except ImportError:
            logger.warning("OpenCV not available — using PIL fallback")

    async def process_image(
        self,
        image_data: bytes,
        language: str = "rus+eng",
        min_confidence: float = 30.0,
    ) -> OCRResult:
        """
        Process an uploaded image and extract text.
        
        Args:
            image_data: Raw image bytes (JPG, PNG, etc.)
            language: Tesseract language code (rus+eng for Russian)
            min_confidence: Minimum word confidence to include (0-100)
        
        Returns:
            OCRResult with extracted text and confidence scores
        """
        if not self._tesseract_available:
            return OCRResult(
                full_text="",
                avg_confidence=0.0,
                warnings=[
                    "Tesseract OCR не установлен. "
                    "Установите: sudo apt install tesseract-ocr tesseract-ocr-rus"
                ],
            )

        # 1. Load image
        try:
            image = Image.open(io.BytesIO(image_data))
        except Exception as e:
            raise ValueError(f"Invalid image data: {e}")

        result = OCRResult(
            image_width=image.width,
            image_height=image.height,
        )

        # 2. Preprocess
        processed = await asyncio.to_thread(self._preprocess_image, image)

        # 3. Recognize with Tesseract
        try:
            import pytesseract

            # Get full text
            full_text = await asyncio.to_thread(
                pytesseract.image_to_string,
                processed,
                lang=language,
                config="--psm 6 --oem 3",
            )
            result.full_text = full_text.strip()

            # Get detailed data per word
            data = await asyncio.to_thread(
                pytesseract.image_to_data,
                processed,
                lang=language,
                config="--psm 6 --oem 3",
                output_type=pytesseract.Output.DICT,
            )

            # Parse regions
            n_boxes = len(data["text"])
            confidences = []
            for i in range(n_boxes):
                word = data["text"][i].strip()
                conf = float(data["conf"][i])

                if word and conf >= min_confidence:
                    region = OCRRegion(
                        text=word,
                        confidence=conf / 100.0,
                        bbox=(
                            data["left"][i],
                            data["top"][i],
                            data["width"][i],
                            data["height"][i],
                        ),
                    )
                    result.regions.append(region)
                    confidences.append(conf)

            # Average confidence
            if confidences:
                result.avg_confidence = sum(confidences) / len(confidences) / 100.0

            # Warnings for low confidence
            if result.avg_confidence < 0.5:
                result.warnings.append(
                    "Низкая уверенность распознавания. "
                    "Проверьте качество фото и попробуйте снова."
                )
            if len(result.full_text) < 50:
                result.warnings.append(
                    "Распознано мало текста. "
                    "Убедитесь, что фото чёткое и текст хорошо виден."
                )

            logger.info(
                f"OCR completed: {len(result.full_text)} chars, "
                f"confidence={result.avg_confidence:.1%}, "
                f"warnings={len(result.warnings)}"
            )

        except Exception as e:
            logger.error(f"Tesseract recognition failed: {e}")
            result.warnings.append(f"Ошибка распознавания: {e}")

        return result

    def _preprocess_image(self, image: Image.Image) -> Image.Image:
        """
        Preprocess image for better OCR accuracy.
        
        Steps:
        1. Convert to grayscale
        2. Enhance contrast
        3. Binarize (Otsu's method if OpenCV available, else threshold)
        4. Denoise
        5. Deskew (if OpenCV available)
        """
        # Grayscale
        if image.mode != "L":
            image = image.convert("L")

        # Enhance contrast
        enhancer = ImageEnhance.Contrast(image)
        image = enhancer.enhance(1.5)

        # Sharpen
        image = image.filter(ImageFilter.SHARPEN)

        if self._cv2_available:
            return self._preprocess_with_opencv(image)
        else:
            return self._preprocess_with_pil(image)

    def _preprocess_with_opencv(self, image: Image.Image) -> Image.Image:
        """Preprocess using OpenCV for better results."""
        import cv2

        # Convert PIL to numpy
        img_array = np.array(image)

        # Otsu's binarization
        _, binary = cv2.threshold(
            img_array, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU
        )

        # Denoise
        denoised = cv2.fastNlMeansDenoising(binary, h=10)

        # Deskew (simple approach)
        coords = np.column_map(np.where(denoised > 0))
        if len(coords) > 100:
            angle = cv2.minAreaRect(coords)[-1]
            if angle < -45:
                angle = 90 + angle
            if abs(angle) > 0.5:
                center = tuple(np.array(denoised.shape[::-1]) / 2)
                matrix = cv2.getRotationMatrix2D(center, angle, 1.0)
                denoised = cv2.warpAffine(
                    denoised,
                    matrix,
                    (denoised.shape[1], denoised.shape[0]),
                    flags=cv2.INTER_CUBIC,
                    borderMode=cv2.BORDER_REPLICATE,
                )

        return Image.fromarray(denoised)

    def _preprocess_with_pil(self, image: Image.Image) -> Image.Image:
        """Fallback preprocessing using PIL only."""
        # Simple threshold binarization
        threshold = 128
        image = image.point(lambda p: 255 if p > threshold else 0)

        return image

    async def process_image_file(
        self,
        file_path: str | Path,
        language: str = "rus+eng",
    ) -> OCRResult:
        """Process an image file from disk."""
        file_path = Path(file_path)
        if not file_path.exists():
            raise FileNotFoundError(f"Image not found: {file_path}")

        with open(file_path, "rb") as f:
            image_data = f.read()

        return await self.process_image(image_data, language)


# Global singleton
_ocr_service: Optional[OCRService] = None


def get_ocr_service() -> OCRService:
    """Get or create the global OCR service instance."""
    global _ocr_service
    if _ocr_service is None:
        _ocr_service = OCRService()
    return _ocr_service
