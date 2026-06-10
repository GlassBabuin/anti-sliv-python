#!/usr/bin/env python3
"""
Proxy Manager v7.1 — Финальная версия для Anti-Sliv
Поддержка: Прямое подключение + SOCKS5 + VLESS
"""
import asyncio
import aiohttp
import os
import logging
from typing import List, Optional, Dict
from urllib.parse import urlparse, parse_qs, unquote
from aiohttp_socks import ProxyConnector

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
log = logging.getLogger("ProxyManager")

GEMINI_KEY = (os.getenv("GEMINI_API_KEY") or 
              os.getenv("GEMINI_API_KEYS", "").split(",")[0].strip())
VLESS_URL = os.getenv("PROXY_SUBSCRIPTION_VLESS", "")

GEMINI_CHECK_URL = "https://generativelanguage.googleapis.com/v1beta/models?key={key}&pageSize=1"


def parse_vless(link: str) -> Optional[Dict]:
    if not link.startswith("vless://"):
        return None
    try:
        parsed = urlparse(link)
        return {
            "host": parsed.hostname,
            "port": parsed.port or 443,
            "uuid": parsed.username,
            "name": unquote(parse_qs(parsed.query).get("remarks", [""])[0]) or parsed.hostname
        }
    except:
        return None


async def download_subscription(url: str) -> List[str]:
    if not url:
        return []
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as session:
            async with session.get(url) as resp:
                if resp.status == 200:
                    text = await resp.text()
                    return [l.strip() for l in text.splitlines() if l.strip()]
    except Exception as e:
        log.error(f"Ошибка загрузки: {e}")
    return []


async def test_gemini(url: str, proxy: Optional[str] = None) -> bool:
    try:
        if proxy:
            connector = ProxyConnector.from_url(proxy)
            session = aiohttp.ClientSession(connector=connector, timeout=aiohttp.ClientTimeout(total=12))
        else:
            session = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=8))
        
        async with session:
            async with session.get(url) as resp:
                return resp.status == 200
    except:
        return False


async def ensure_proxy_active() -> bool:
    log.info("🔍 Проверка Gemini...")

    url = GEMINI_CHECK_URL.format(key=GEMINI_KEY)

    # 1. Прямое подключение
    if await test_gemini(url):
        log.info("✅ Прямое подключение работает")
        return True

    log.info("🌐 Загружаем подписку...")

    links = await download_subscription(VLESS_URL)
    nodes = [parse_vless(l) for l in links if l.startswith("vless://")]
    nodes = [n for n in nodes if n]

    log.info(f"📡 {len(nodes)} VLESS узлов")

    # 2. SOCKS5 (первые 12 узлов)
    for node in nodes[:12]:
        proxy = f"socks5://{node['host']}:{node['port']}"
        if await test_gemini(url, proxy):
            log.info(f"✅ SOCKS5 OK: {node['host']}:{node['port']}")
            os.environ["HTTP_PROXY"] = proxy
            os.environ["HTTPS_PROXY"] = proxy
            return True

    log.error("❌ Рабочий прокси не найден")
    return False


async def start_proxy_background():
    pass
