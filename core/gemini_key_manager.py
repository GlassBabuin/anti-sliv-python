"""
Gemini Key Manager v3.0
"""

import asyncio
import os
from datetime import datetime, timezone
from dataclasses import dataclass
from typing import List, Optional
from loguru import logger
from dotenv import load_dotenv

load_dotenv()   # ← Загружаем .env


class RateLimitAllKeysError(Exception):
    pass


@dataclass
class GeminiKey:
    key: str
    index: int
    exhausted: bool = False
    exhausted_at: Optional[datetime] = None
    requests_today: int = 0
    errors_today: int = 0

    @property
    def short(self) -> str:
        return f"{self.key[:7]}...{self.key[-3:]}"

    def mark_exhausted(self):
        self.exhausted = True
        self.exhausted_at = datetime.now(timezone.utc)
        logger.warning(f"🔑 Ключ #{self.index} ({self.short}) исчерпан")

    def reset(self):
        self.exhausted = False
        self.exhausted_at = None
        self.requests_today = 0
        self.errors_today = 0


class GeminiKeyManager:
    def __init__(self, keys: List[str]):
        if not keys:
            raise ValueError("Список ключей Gemini пуст!")

        self._keys = [GeminiKey(key=k.strip(), index=i + 1) for i, k in enumerate(keys) if k.strip()]
        self._current_idx = 0
        self._lock = asyncio.Lock()
        self._last_reset_date = self._today_utc()

        logger.info(f"🔑 Загружено {len(self._keys)} ключей Gemini")

    @property
    def current_key(self) -> str:
        self._maybe_reset_daily()
        key = self._keys[self._current_idx]
        if key.exhausted:
            for i, k in enumerate(self._keys):
                if not k.exhausted:
                    self._current_idx = i
                    return k.key
            raise RateLimitAllKeysError("Все ключи исчерпаны")
        return key.key

    @property
    def current_key_info(self):
        return self._keys[self._current_idx]

    async def mark_current_exhausted(self) -> str:
        async with self._lock:
            current = self._keys[self._current_idx]
            current.mark_exhausted()
            for offset in range(1, len(self._keys) + 1):
                next_idx = (self._current_idx + offset) % len(self._keys)
                if not self._keys[next_idx].exhausted:
                    self._current_idx = next_idx
                    return self._keys[next_idx].key
            raise RateLimitAllKeysError("Все ключи исчерпаны")

    def increment_requests(self):
        self._keys[self._current_idx].requests_today += 1

    def _today_utc(self):
        return datetime.now(timezone.utc).strftime("%Y-%m-%d")

    def _maybe_reset_daily(self):
        today = self._today_utc()
        if today != self._last_reset_date:
            self._last_reset_date = today
            for key in self._keys:
                key.reset()
            self._current_idx = 0


_manager = None


def get_key_manager():
    global _manager
    if _manager is None:
        keys_str = os.getenv("GEMINI_API_KEYS") or os.getenv("GEMINI_API_KEY", "")
        keys = [k.strip() for k in keys_str.split(",") if k.strip()]

        if not keys:
            raise RuntimeError(
                "Нет ключей Gemini! Создай файл .env в корне проекта и добавь строку:\n"
                "GEMINI_API_KEYS=твой_ключ1,твой_ключ2"
            )
        _manager = GeminiKeyManager(keys)
    return _manager
