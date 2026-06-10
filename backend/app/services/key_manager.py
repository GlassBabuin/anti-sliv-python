"""
Gemini API Key Manager with automatic rotation.

Strategy:
- Pool of N keys from GEMINI_API_KEYS env var (comma-separated)
- On 429 PerDay -> mark key exhausted, switch to next
- On 429 RPM -> wait 60s, retry same key (max 3 times)
- All keys exhausted -> RateLimitAllKeysError
- Daily reset at 00:00 UTC (03:00 MSK)
- Thread-safe with asyncio.Lock
"""

import asyncio
import os
from datetime import datetime, timezone
from dataclasses import dataclass, field
from loguru import logger


class RateLimitError(Exception):
    """Current key exhausted daily limit — need rotation."""
    pass


class RateLimitAllKeysError(Exception):
    """All keys exhausted daily limit."""
    pass


@dataclass
class GeminiKey:
    key: str
    index: int
    exhausted: bool = False
    exhausted_at: datetime | None = None
    requests_today: int = 0
    errors_today: int = 0

    @property
    def short(self) -> str:
        return f"{self.key[:7]}...{self.key[-3:]}"

    def mark_exhausted(self):
        self.exhausted = True
        self.exhausted_at = datetime.now(timezone.utc)
        logger.warning(
            f"Key #{self.index} ({self.short}) exhausted — switching"
        )

    def reset(self):
        self.exhausted = False
        self.exhausted_at = None
        self.requests_today = 0
        self.errors_today = 0
        logger.info(f"Key #{self.index} ({self.short}) reset (new day)")


class GeminiKeyManager:
    """
    API key pool with automatic rotation.

    Usage:
        key_manager = GeminiKeyManager(keys=["key1", "key2"])
        api_key = key_manager.current_key
        ...on 429 PerDay...
        await key_manager.mark_current_exhausted()
        api_key = key_manager.current_key  # auto-switched
    """

    def __init__(self, keys: list[str]):
        if not keys:
            raise ValueError("Key list is empty!")

        self._keys = [
            GeminiKey(key=k.strip(), index=i + 1)
            for i, k in enumerate(keys)
            if k.strip()
        ]
        self._current_idx = 0
        self._lock = asyncio.Lock()
        self._last_reset_date: str = self._today_utc()

        logger.info(
            f"KeyManager: {len(self._keys)} keys loaded. "
            f"Active: #{self._keys[0].index} ({self._keys[0].short})"
        )

    @property
    def current_key(self) -> str:
        """Returns active key. Auto-switches if exhausted."""
        self._maybe_reset_daily()
        key = self._keys[self._current_idx]
        if key.exhausted:
            for i, k in enumerate(self._keys):
                if not k.exhausted:
                    self._current_idx = i
                    logger.info(f"Auto-switch to key #{k.index} ({k.short})")
                    return k.key
            raise RateLimitAllKeysError(self._all_exhausted_message())
        return key.key

    @property
    def current_key_info(self) -> GeminiKey:
        return self._keys[self._current_idx]

    def status(self) -> str:
        parts = []
        for k in self._keys:
            state = "OK" if not k.exhausted else "EXHAUSTED"
            active = " <- ACTIVE" if k is self.current_key_info else ""
            parts.append(
                f"  [{state}] Key #{k.index} ({k.short}) "
                f"req={k.requests_today} err={k.errors_today}{active}"
            )
        return "\n".join(parts)

    def available_count(self) -> int:
        return sum(1 for k in self._keys if not k.exhausted)

    async def mark_current_exhausted(self) -> str:
        """Mark current key exhausted, switch to next available."""
        async with self._lock:
            current = self._keys[self._current_idx]
            current.mark_exhausted()

            total = len(self._keys)
            for offset in range(1, total + 1):
                next_idx = (self._current_idx + offset) % total
                candidate = self._keys[next_idx]
                if not candidate.exhausted:
                    self._current_idx = next_idx
                    logger.info(
                        f"Rotated: #{current.index} -> #{candidate.index} "
                        f"({candidate.short}). Available: {self.available_count()}/{total}"
                    )
                    return candidate.key

            raise RateLimitAllKeysError(self._all_exhausted_message())

    async def switch_to_next_available(self, reason: str = "temporary error") -> str:
        """Rotate to the next non-exhausted key without marking current exhausted."""
        async with self._lock:
            current = self._keys[self._current_idx]
            total = len(self._keys)

            for offset in range(1, total + 1):
                next_idx = (self._current_idx + offset) % total
                candidate = self._keys[next_idx]
                if not candidate.exhausted:
                    if next_idx == self._current_idx:
                        return candidate.key
                    self._current_idx = next_idx
                    logger.info(
                        f"Switched key: #{current.index} -> #{candidate.index} "
                        f"({candidate.short}) due to {reason}"
                    )
                    return candidate.key

            raise RateLimitAllKeysError(self._all_exhausted_message())

    async def handle_429(self, response_headers: dict) -> str | None:
        """
        Handle 429 response from Gemini API.

        Returns:
            - None: RPM limit, wait and retry same key
            - New key string: PerDay limit, switched to new key
            - Raises RateLimitAllKeysError: all keys exhausted
        """
        error_type = response_headers.get("x-goog-quota-type", "unknown")

        if error_type == "RESOURCE_EXHAUSTED_PER_DAY":
            return await self.mark_current_exhausted()

        elif error_type == "RESOURCE_EXHAUSTED_PER_MINUTE":
            wait_time = 60
            logger.warning(
                f"RPM limit on key #{self.current_key_info.index}. "
                f"Waiting {wait_time}s before retry."
            )
            await asyncio.sleep(wait_time)
            return self.current_key

        else:
            logger.error(f"Unknown 429 type: {error_type}")
            return await self.mark_current_exhausted()

    def increment_requests(self):
        self._keys[self._current_idx].requests_today += 1

    def increment_errors(self):
        self._keys[self._current_idx].errors_today += 1

    def _today_utc(self) -> str:
        return datetime.now(timezone.utc).strftime("%Y-%m-%d")

    def _maybe_reset_daily(self):
        """Reset all key counters at start of new UTC day (03:00 MSK)."""
        today = self._today_utc()
        if today != self._last_reset_date:
            self._last_reset_date = today
            for key in self._keys:
                key.reset()
            self._current_idx = 0
            logger.info(
                f"New day (UTC): all {len(self._keys)} keys reset, "
                f"starting with #{self._keys[0].index}"
            )

    def _all_exhausted_message(self) -> str:
        msk_reset = "03:00 MSK (00:00 UTC)"
        return (
            f"All {len(self._keys)} Gemini keys have reached daily limit.\n"
            f"Limits reset at {msk_reset}.\n"
            f"Add more keys to GEMINI_API_KEYS in .env file."
        )


# Global singleton
_manager: GeminiKeyManager | None = None


def _load_keys() -> list[str]:
    """
    Load keys from env with priority:
    1. GEMINI_API_KEYS (comma-separated, from settings or env)
    2. GEMINI_API_KEY (single key)
    """
    try:
        from app.config import get_settings
        settings = get_settings()

        if settings.gemini_api_keys:
            keys = [k.strip() for k in settings.gemini_api_keys.split(",") if k.strip()]
            if keys:
                return keys

        if settings.gemini_api_key:
            return [settings.gemini_api_key.strip()]

    except Exception as e:
        logger.warning(f"Cannot read keys from settings: {e}")

    multi = os.environ.get("GEMINI_API_KEYS", "").strip()
    if multi:
        keys = [k.strip() for k in multi.split(",") if k.strip()]
        if keys:
            return keys

    single = os.environ.get("GEMINI_API_KEY", "").strip()
    if single:
        return [single]

    return []


def get_key_manager() -> GeminiKeyManager:
    """Return global key manager singleton. Creates on first call."""
    global _manager
    if _manager is None:
        keys = _load_keys()
        if not keys:
            logger.warning(
                "No Gemini keys found — running in demo mode. "
                "Set GEMINI_API_KEYS=key1,key2,... in .env for AI features."
            )
            keys = ["demo-key-placeholder"]
        _manager = GeminiKeyManager(keys)
    return _manager


def reset_manager():
    """For testing — reset singleton."""
    global _manager
    _manager = None
