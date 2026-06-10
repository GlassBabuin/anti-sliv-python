"""
Полная интеграция с Proxy Manager v6.0 (твоя версия из старого проекта)
"""

import asyncio
import aiohttp
import os
from loguru import logger
from typing import Optional


class ProxyManagerV6:
    """
    Клиент для работы с Proxy Manager v6.0
    """

    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.session: Optional[aiohttp.ClientSession] = None

    async def get_best_proxy(self) -> Optional[str]:
        """Получить лучший рабочий прокси"""
        try:
            if not self.session:
                self.session = aiohttp.ClientSession()

            async with self.session.get(f"{self.base_url}/best", timeout=10) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    proxy = data.get("proxy") or data.get("socks") or data.get("http")
                    if proxy:
                        logger.info(f"✅ Proxy Manager v6.0 → {proxy[:55]}...")
                        return proxy
        except Exception as e:
            logger.warning(f"Proxy Manager v6.0 недоступен: {e}")
        return None

    async def close(self):
        if self.session:
            await self.session.close()


# Глобальный клиент
proxy_manager = ProxyManagerV6()
