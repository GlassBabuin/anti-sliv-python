"""
Proxy Manager Integration (опциональная)
Если aiohttp не установлен — просто работаем без прокси
"""

import os
from loguru import logger

try:
    import aiohttp
    AIOHTTP_AVAILABLE = True
except ImportError:
    AIOHTTP_AVAILABLE = False
    logger.warning("aiohttp не установлен — работаем без Proxy Manager")


class ProxyManagerClient:
    def __init__(self):
        self.proxy_url = os.getenv("PROXY_MANAGER_URL")
        self.session = None

    async def get_best_proxy(self):
        if not self.proxy_url or not AIOHTTP_AVAILABLE:
            return None
        try:
            if self.session is None:
                self.session = aiohttp.ClientSession()
            async with self.session.get(f"{self.proxy_url}/best", timeout=5) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    return data.get("proxy")
        except Exception as e:
            logger.debug(f"Proxy Manager недоступен: {e}")
        return None

    async def close(self):
        if self.session:
            await self.session.close()


proxy_client = ProxyManagerClient()
