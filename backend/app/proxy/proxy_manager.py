#!/usr/bin/env python3
"""
Proxy Manager v6.0 - Smart & Free Strategy
===========================================
Двухфазная система БЕЗ траты токенов Gemini:
 Фаза 1: Проверяем доступ к Google через БЕСПЛАТНЫЙ /models endpoint
 (не тратит токены, просто проверяет IP-блокировку)
 Фаза 2: Прошедшие проверяются на Telegram + Supabase DB
 (только ОДИН финальный Gemini запрос для победителя)
 Финал: Запускаем лучший + вшиваем прокси в окружение Python
"""

import asyncio
import aiohttp
import time
import base64
import json
import subprocess
import sys
import os
import platform
import zipfile
import io
import logging
import socket
import tempfile
import traceback
from dataclasses import dataclass, field
from typing import Optional, List, Tuple, Dict
from urllib.parse import unquote
from datetime import datetime

# ============================================================
# АВТОУСТАНОВКА ЗАВИСИМОСТЕЙ
# ============================================================
def install_deps():
    packages = {
        "aiohttp": "aiohttp",
        "aiohttp_socks": "aiohttp-socks",
        "python_socks": "python-socks[asyncio]",
    }
    missing = []
    for imp, pkg in packages.items():
        try:
            __import__(imp)
        except ImportError:
            missing.append(pkg)
    if missing:
        print(f"📦 Устанавливаю: {', '.join(missing)}...")
        for pkg in missing:
            subprocess.check_call(
                [sys.executable, "-m", "pip", "install", pkg, "-q"],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        print("✅ Зависимости установлены")

install_deps()
from aiohttp_socks import ProxyConnector

# ============================================================
# КОНФИГУРАЦИЯ
# ============================================================
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("ProxyManager")

IS_WINDOWS = platform.system() == "Windows"
IS_MAC = platform.system() == "Darwin"

# ─── API КЛЮЧИ ───────────────────────────────────────────────
TG_TOKEN = os.getenv("PROXY_TG_TOKEN", "8244817379:AAH2Hh4f8K_wAHwbbWC-wJl5MF5nxkoshmY")
GEMINI_KEY = os.getenv("PROXY_GEMINI_KEY", "AIzaSyCh1DZVzoy9XmO6hNMTtquSrK9pgJCl7gI")
DB_HOST = os.getenv("PROXY_DB_HOST", "aws-1-eu-central-1.pooler.supabase.com")
DB_PORT = int(os.getenv("PROXY_DB_PORT", "6543"))

# ─── URL подписок ────────────────────────────────────────────
SUBSCRIPTION_URLS = {
    "vless": os.getenv(
        "PROXY_SUBSCRIPTION_VLESS",
        "https://vpnd.io/subscription/vless/dcee5b198ef304da7c2ca72f54dbb6923eb0fd47806fa39faf90bf49e245c203/?re=1"
    ),
    "ss": os.getenv(
        "PROXY_SUBSCRIPTION_SS",
        "https://vpnd.io/subscription/ss/dcee5b198ef304da7c2ca72f54dbb6923eb0fd47806fa39faf90bf49e245c203/?ru=1"
    ),
}

# ─── Параметры тестирования ──────────────────────────────────
MAX_RTT_MS = 1500
GEMINI_TIMEOUT = 10
TELEGRAM_TIMEOUT = 6
SUPABASE_TIMEOUT = 6
TCP_PING_TIMEOUT = 3.0
TCP_PING_CONCURRENCY = 100
XRAY_START_TIMEOUT = 5.0
XRAY_SOCKS_PORT = 10808
XRAY_HTTP_PORT = 10809

# ─── Эндпоинты ───────────────────────────────────────────────
# БЕСПЛАТНЫЙ: просто проверяет что IP не заблокирован Google
# Не тратит токены! Просто отдаёт JSON со списком моделей.
GEMINI_FREE_CHECK_URL = (
    f"https://generativelanguage.googleapis.com/v1beta/models"
    f"?key={GEMINI_KEY}&pageSize=1"
)

# ПЛАТНЫЙ: реальный запрос генерации (используем ТОЛЬКО для победителя)
GEMINI_GENERATE_URL = (
    "https://generativelanguage.googleapis.com/v1beta/"
    "models/gemini-2.5-flash:generateContent"
)
TG_GET_ME_URL = f"https://api.telegram.org/bot{TG_TOKEN}/getMe"

# ─── Пути ────────────────────────────────────────────────────
TEMP_DIR = tempfile.gettempdir()
if IS_WINDOWS:
    XRAY_DIR = os.path.join(os.environ.get("LOCALAPPDATA", TEMP_DIR), "xray")
elif IS_MAC:
    XRAY_DIR = os.path.expanduser("~/Library/Application Support/xray")
else:
    XRAY_DIR = os.path.expanduser("~/.local/share/xray")

XRAY_CONFIG_PATH = os.path.join(XRAY_DIR, "config.json")
XRAY_LOG_PATH = os.path.join(XRAY_DIR, "run.log")
BEST_PROXY_CACHE = os.path.join(XRAY_DIR, "best_proxy.json")

# ============================================================
# СТРУКТУРЫ ДАННЫХ
# ============================================================
@dataclass
class ProxyNode:
    protocol: str
    raw: str
    host: str = ""
    port: int = 0
    uuid: str = ""
    password: str = ""
    method: str = ""
    name: str = ""
    network: str = "tcp"
    tls: bool = False
    flow: str = ""
    path: str = ""
    sni: str = ""
    extra: dict = field(default_factory=dict)

    def __str__(self):
        return f"[{self.protocol.upper()}] {self.name} ({self.host}:{self.port})"

    def short_name(self, max_len: int = 42) -> str:
        s = self.name or f"{self.host}:{self.port}"
        return s[:max_len]

    def to_dict(self) -> dict:
        """Сериализация для кэша"""
        return {
            "protocol": self.protocol,
            "raw": self.raw,
            "host": self.host,
            "port": self.port,
            "uuid": self.uuid,
            "password": self.password,
            "method": self.method,
            "name": self.name,
            "network": self.network,
            "tls": self.tls,
            "flow": self.flow,
            "path": self.path,
            "sni": self.sni,
            "extra": self.extra,
        }

    @staticmethod
    def from_dict(d: dict) -> "ProxyNode":
        """Десериализация из кэша"""
        return ProxyNode(**d)

@dataclass
class ServiceTestResult:
    name: str
    ok: bool = False
    rtt_ms: float = 9999.0
    error: str = ""
    details: str = ""

@dataclass
class ProxyTestResult:
    node: ProxyNode
    tcp_rtt_ms: float = 9999.0
    services: List[ServiceTestResult] = field(default_factory=list)
    all_passed: bool = False
    fail_reason: str = ""
    avg_rtt_ms: float = 9999.0
    score: float = 0.0

    def calc_score(self):
        ok_rtts = [s.rtt_ms for s in self.services if s.ok and s.rtt_ms < 9000]
        self.avg_rtt_ms = sum(ok_rtts) / len(ok_rtts) if ok_rtts else 9999.0
        self.all_passed = all(s.ok for s in self.services)
        if self.all_passed and self.avg_rtt_ms < MAX_RTT_MS:
            self.score = 10000.0 / (self.avg_rtt_ms + 1) + 1000.0 / (self.tcp_rtt_ms + 1)
        else:
            self.score = 0.0

    def format_line(self) -> str:
        if self.all_passed:
            return (f"✅ {self.node.short_name():<42} "
                    f"TCP:{self.tcp_rtt_ms:>5.0f}ms "
                    f"AVG:{self.avg_rtt_ms:>5.0f}ms "
                    f"Score:{self.score:>6.1f}")
        return (f"❌ {self.node.short_name():<42} "
                f"TCP:{self.tcp_rtt_ms:>5.0f}ms {self.fail_reason}")

# ============================================================
# ПАРСЕР ПОДПИСКИ
# ============================================================
class SubscriptionParser:

    @staticmethod
    async def fetch_all() -> List[ProxyNode]:
        nodes: List[ProxyNode] = []
        seen: set = set()
        async with aiohttp.ClientSession() as session:
            for proto_name, url in SUBSCRIPTION_URLS.items():
                raw_lines = await SubscriptionParser._fetch_one(session, url, proto_name)
                count = 0
                for line in raw_lines:
                    node = SubscriptionParser._parse_line(line)
                    if node and node.host and node.port > 0:
                        key = f"{node.host}:{node.port}:{node.uuid or node.password}"
                        if key not in seen:
                            seen.add(key)
                            nodes.append(node)
                            count += 1
                log.info(f" [{proto_name.upper()}] Распарсено: {count} уникальных узлов")
        log.info(f"📊 Итого уникальных узлов: {len(nodes)}")
        return nodes

    @staticmethod
    async def _fetch_one(session, url, label) -> List[str]:
        log.info(f"📡 Загружаю [{label.upper()}] подписку...")
        try:
            async with session.get(
                url,
                headers={"User-Agent": "v2rayNG/1.8.0"},
                timeout=aiohttp.ClientTimeout(total=20),
            ) as resp:
                raw = await resp.text(encoding="utf-8", errors="ignore")
                log.info(f" HTTP {resp.status}, {len(raw)} байт")
                return SubscriptionParser._decode(raw)
        except Exception as e:
            log.error(f" ❌ Ошибка загрузки: {e}")
            return []

    @staticmethod
    def _decode(raw: str) -> List[str]:
        stripped = raw.strip()
        try:
            padded = stripped + "=" * (-len(stripped) % 4)
            decoded = base64.b64decode(padded).decode("utf-8", errors="ignore")
            lines = [l.strip() for l in decoded.splitlines() if l.strip()]
            protos = ("vless://", "ss://", "vmess://", "trojan://")
            if sum(1 for l in lines if l.startswith(protos)) >= 2:
                log.info(f" Формат: Base64, {len(lines)} строк")
                return lines
        except Exception:
            pass
        lines = [l.strip() for l in stripped.splitlines() if l.strip()]
        log.info(f" Формат: plain text, {len(lines)} строк")
        return lines

    @staticmethod
    def _parse_line(line: str) -> Optional[ProxyNode]:
        if line.startswith("vless://"):
            return SubscriptionParser._parse_vless(line[8:])
        elif line.startswith("ss://"):
            return SubscriptionParser._parse_ss(line[5:])
        return None

    @staticmethod
    def _parse_vless(url: str) -> Optional[ProxyNode]:
        try:
            parts = url.split("#", 1)
            main_part = parts[0]
            name = unquote(parts[1]) if len(parts) > 1 else ""

            addr_part, params_str = main_part.split("?", 1)
            uuid, rest = addr_part.split("@", 1)
            host, port = SubscriptionParser._split_host_port(rest)

            from urllib.parse import parse_qs
            params = parse_qs(params_str)

            return ProxyNode(
                protocol="vless",
                raw=url,
                host=host,
                port=int(port),
                uuid=uuid,
                name=name,
                network=params.get("type", ["tcp"])[0],
                tls=params.get("security", ["none"])[0] == "tls",
                flow=params.get("flow", [""])[0],
                path=params.get("path", [""])[0],
                sni=params.get("sni", [host])[0],
                extra={"fp": params.get("fp", [""])[0], "alpn": params.get("alpn", [""])[0]},
            )
        except Exception as e:
            log.warning(f" Ошибка парсинга VLESS: {e}")
            return None

    @staticmethod
    def _parse_ss(url: str) -> Optional[ProxyNode]:
        try:
            parts = url.split("#", 1)
            main_part = parts[0]
            name = unquote(parts[1]) if len(parts) > 1 else ""

            if "@" in main_part:
                method_pass, host_port = main_part.split("@", 1)
                decoded = SubscriptionParser._safe_b64decode(method_pass)
                if ":" in decoded:
                    method, password = decoded.split(":", 1)
                else:
                    method = "none"
                    password = decoded
            else:
                decoded = SubscriptionParser._safe_b64decode(main_part)
                if ":" in decoded:
                    method, rest = decoded.split(":", 1)
                    if "@" in rest:
                        password, host_port = rest.split("@", 1)
                    else:
                        password = ""
                        host_port = rest
                else:
                    method = "none"
                    password = decoded
                    host_port = ""

            host, port = SubscriptionParser._split_host_port(host_port)

            return ProxyNode(
                protocol="ss",
                raw=url,
                host=host,
                port=int(port) if port else 0,
                password=password,
                method=method,
                name=name,
            )
        except Exception as e:
            log.warning(f" Ошибка парсинга SS: {e}")
            return None

    @staticmethod
    def _safe_b64decode(s: str) -> str:
        s = s.strip()
        s += "=" * (-len(s) % 4)
        return base64.b64decode(s).decode("utf-8", errors="ignore")

    @staticmethod
    def _split_host_port(s: str) -> Tuple[str, str]:
        if s.startswith("["):
            bracket_end = s.index("]")
            host = s[1:bracket_end]
            port = s[bracket_end + 2:] if bracket_end + 2 < len(s) else ""
        elif ":" in s:
            parts = s.rsplit(":", 1)
            host, port = parts[0], parts[1]
        else:
            host, port = s, ""
        return host, port

# ============================================================
# XRAY MANAGER
# ============================================================
class XrayManager:
    _process: Optional[subprocess.Popen] = None

    @staticmethod
    def _get_xray_bin() -> str:
        ext = ".exe" if IS_WINDOWS else ""
        return os.path.join(XRAY_DIR, f"xray{ext}")

    @staticmethod
    async def ensure_installed() -> bool:
        bin_path = XrayManager._get_xray_bin()
        if os.path.isfile(bin_path):
            try:
                result = subprocess.run([bin_path, "-version"], capture_output=True, timeout=5)
                if result.returncode == 0:
                    log.info(f"✅ Xray уже установлен: {result.stdout.decode().split()[0]}")
                    return True
            except Exception:
                pass

        arch = platform.machine().lower()
        if arch in ("x86_64", "amd64", "x64"):
            arch = "64"
        elif arch in ("aarch64", "arm64"):
            arch = "arm64-v8a"
        elif arch.startswith("arm"):
            arch = "arm32-v7a"
        else:
            arch = "64"

        os_name = "windows" if IS_WINDOWS else ("darwin" if IS_MAC else "linux")
        zip_name = f"Xray-{os_name}-{arch}.zip"
        download_url = f"https://github.com/XTLS/Xray-core/releases/download/v25.6.30/{zip_name}"

        log.info(f"⬇️  Скачиваю Xray: {download_url}")
        os.makedirs(XRAY_DIR, exist_ok=True)
        zip_path = os.path.join(TEMP_DIR, zip_name)

        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(download_url, timeout=aiohttp.ClientTimeout(total=120)) as resp:
                    if resp.status != 200:
                        log.error(f" ❌ HTTP {resp.status}")
                        return False
                    with open(zip_path, "wb") as f:
                        f.write(await resp.read())

            log.info(f"📦 Распаковываю...")
            with zipfile.ZipFile(zip_path, "r") as z:
                for name in z.namelist():
                    if name.startswith("xray") and not name.endswith("/"):
                        target = os.path.join(XRAY_DIR, os.path.basename(name))
                        with z.open(name) as src, open(target, "wb") as dst:
                            dst.write(src.read())
                        if not IS_WINDOWS:
                            os.chmod(target, 0o755)

            if os.path.isfile(bin_path):
                log.info(f"✅ Xray установлен: {bin_path}")
                return True
            else:
                log.error(f" ❌ Бинарник не найден после распаковки")
                return False
        except Exception as e:
            log.error(f" ❌ Ошибка установки Xray: {e}")
            traceback.print_exc()
            return False

    @staticmethod
    def generate_config(proxy_node: ProxyNode) -> dict:
        if proxy_node.protocol == "vless":
            inbound = {
                "port": XRAY_SOCKS_PORT,
                "listen": "127.0.0.1",
                "protocol": "socks",
                "settings": {"auth": "noauth", "udp": True},
                "sniffing": {"enabled": True, "destOverride": ["http", "tls"]},
            }
            outbound = {
                "protocol": "vless",
                "settings": {
                    "vnext": [{
                        "address": proxy_node.host,
                        "port": proxy_node.port,
                        "users": [{
                            "id": proxy_node.uuid,
                            "encryption": "none",
                            "flow": proxy_node.flow,
                        }],
                    }],
                },
                "streamSettings": {
                    "network": proxy_node.network,
                    "security": "tls" if proxy_node.tls else "none",
                    "tlsSettings": {"serverName": proxy_node.sni or proxy_node.host, "allowInsecure": False} if proxy_node.tls else {},
                    **(
                        {"wsSettings": {"path": proxy_node.path, "headers": {"Host": proxy_node.sni or proxy_node.host}}}
                        if proxy_node.network == "ws" else {}
                    ),
                },
                "mux": {"enabled": True, "concurrency": 8},
            }
        elif proxy_node.protocol == "ss":
            inbound = {
                "port": XRAY_SOCKS_PORT,
                "listen": "127.0.0.1",
                "protocol": "socks",
                "settings": {"auth": "noauth", "udp": True},
                "sniffing": {"enabled": True, "destOverride": ["http", "tls"]},
            }
            outbound = {
                "protocol": "shadowsocks",
                "settings": {
                    "servers": [{
                        "address": proxy_node.host,
                        "port": proxy_node.port,
                        "method": proxy_node.method or "none",
                        "password": proxy_node.password,
                    }],
                },
            }
        else:
            raise ValueError(f"Unsupported protocol: {proxy_node.protocol}")

        return {
            "log": {"access": XRAY_LOG_PATH, "error": XRAY_LOG_PATH, "loglevel": "warning"},
            "inbounds": [inbound],
            "outbounds": [outbound],
            "routing": {
                "domainStrategy": "IPIfNonMatch",
                "rules": [],
            },
        }

    @staticmethod
    def start(proxy_node: ProxyNode) -> bool:
        XrayManager.stop()

        config = XrayManager.generate_config(proxy_node)
        with open(XRAY_CONFIG_PATH, "w") as f:
            json.dump(config, f, indent=2)

        bin_path = XrayManager._get_xray_bin()
        log.info(f"🚀 Запускаю Xray через {proxy_node}")

        try:
            creation_flags = subprocess.CREATE_NO_WINDOW if IS_WINDOWS else 0
            XrayManager._process = subprocess.Popen(
                [bin_path, "run", "-config", XRAY_CONFIG_PATH],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                creationflags=creation_flags,
            )
            time.sleep(XRAY_START_TIMEOUT)

            if XrayManager._process.poll() is not None:
                stderr = XrayManager._process.stderr.read().decode()
                log.error(f" ❌ Xray не запустился: {stderr}")
                return False

            os.environ["HTTP_PROXY"] = f"http://127.0.0.1:{XRAY_HTTP_PORT}"
            os.environ["HTTPS_PROXY"] = f"http://127.0.0.1:{XRAY_HTTP_PORT}"
            os.environ["ALL_PROXY"] = f"socks5://127.0.0.1:{XRAY_SOCKS_PORT}"

            log.info(f"✅ Xray запущен (PID: {XrayManager._process.pid})")
            return True
        except Exception as e:
            log.error(f" ❌ Ошибка запуска Xray: {e}")
            traceback.print_exc()
            return False

    @staticmethod
    def stop():
        if XrayManager._process:
            try:
                XrayManager._process.terminate()
                XrayManager._process.wait(timeout=3)
            except Exception:
                try:
                    XrayManager._process.kill()
                except Exception:
                    pass
            XrayManager._process = None
            log.info("🛑 Xray остановлен")

# ============================================================
# ТЕСТИРОВАНИЕ ПРОКСИ
# ============================================================
async def test_tcp_ping(node: ProxyNode, concurrency: int = TCP_PING_CONCURRENCY) -> float:
    semaphore = asyncio.Semaphore(concurrency)

    async def ping_one():
        async with semaphore:
            try:
                start = time.monotonic()
                reader, writer = await asyncio.wait_for(
                    asyncio.open_connection(node.host, node.port),
                    timeout=TCP_PING_TIMEOUT,
                )
                writer.close()
                await writer.wait_closed()
                return (time.monotonic() - start) * 1000
            except Exception:
                return 9999.0

    tasks = [ping_one() for _ in range(3)]
    results = await asyncio.gather(*tasks)
    valid = [r for r in results if r < 9000]
    return min(valid) if valid else 9999.0

async def test_service(url: str, timeout: int, label: str, proxy_url: str = None) -> ServiceTestResult:
    start = time.monotonic()
    try:
        connector = None
        if proxy_url:
            connector = ProxyConnector.from_url(proxy_url)

        async with aiohttp.ClientSession(connector=connector) as session:
            async with session.get(url, timeout=aiohttp.ClientTimeout(total=timeout)) as resp:
                rtt = (time.monotonic() - start) * 1000
                if resp.status == 200:
                    return ServiceTestResult(name=label, ok=True, rtt_ms=rtt)
                else:
                    return ServiceTestResult(name=label, ok=False, rtt_ms=rtt, error=f"HTTP {resp.status}")
    except asyncio.TimeoutError:
        return ServiceTestResult(name=label, ok=False, error="Таймаут")
    except Exception as e:
        return ServiceTestResult(name=label, ok=False, error=str(e)[:100])
    finally:
        if connector:
            await connector.close()

async def test_proxy_with_services(node: ProxyNode) -> ProxyTestResult:
    tcp_rtt = await test_tcp_ping(node)

    services = []
    services.append(await test_service(GEMINI_FREE_CHECK_URL, GEMINI_TIMEOUT, "Gemini /models"))

    proxy_url = f"socks5://{node.host}:{node.port}"

    services.append(await test_service(TG_GET_ME_URL, TELEGRAM_TIMEOUT, "Telegram", proxy_url))

    supabase_url = f"https://{DB_HOST}:{DB_PORT}/health"
    services.append(await test_service(supabase_url, SUPABASE_TIMEOUT, "Supabase", proxy_url))

    result = ProxyTestResult(node=node, tcp_rtt_ms=tcp_rtt, services=services)
    result.calc_score()
    if not result.all_passed:
        failed = [s.name for s in services if not s.ok]
        result.fail_reason = f"Failed: {', '.join(failed)}"
    return result

# ============================================================
# ОСНОВНОЙ ПРОЦЕСС
# ============================================================
async def find_best_proxy() -> Optional[ProxyTestResult]:
    nodes = await SubscriptionParser.fetch_all()
    if not nodes:
        log.error("❌ Прокси не найдены в подписках!")
        return None

    log.info(f"🧪 Тестирую {len(nodes)} прокси...")

    semaphore = asyncio.Semaphore(50)
    async def test_with_limit(node):
        async with semaphore:
            return await test_proxy_with_services(node)

    tasks = [test_with_limit(n) for n in nodes]
    results = await asyncio.gather(*tasks)

    for r in results:
        log.info(f" {r.format_line()}")

    passed = [r for r in results if r.all_passed]
    if not passed:
        log.warning("⚠️ Ни один прокси не прошёл все тесты. Беру лучший по TCP...")
        passed = sorted(results, key=lambda r: r.tcp_rtt_ms)
    else:
        passed.sort(key=lambda r: r.score, reverse=True)

    best = passed[0]
    log.info(f"🏆 Лучший прокси: {best.node} (Score: {best.score:.1f}, AVG RTT: {best.avg_rtt_ms:.0f}ms)")

    with open(BEST_PROXY_CACHE, "w") as f:
        json.dump({"node": best.node.to_dict(), "score": best.score, "timestamp": time.time()}, f, indent=2)

    return best

async def ensure_proxy_active() -> bool:
    if os.path.isfile(BEST_PROXY_CACHE):
        try:
            with open(BEST_PROXY_CACHE, "r") as f:
                cached = json.load(f)
            if time.time() - cached.get("timestamp", 0) < 3600:
                node = ProxyNode.from_dict(cached["node"])
                if XrayManager.start(node):
                    log.info(f"✅ Использую кэшированный прокси: {node}")
                    return True
        except Exception:
            pass

    best = await find_best_proxy()
    if not best:
        return False

    return XrayManager.start(best.node)

async def start_proxy_background():
    while True:
        try:
            await asyncio.sleep(300)
            best = await find_best_proxy()
            if best:
                XrayManager.start(best.node)
        except Exception as e:
            log.error(f" ❌ Ошибка в фоне: {e}")
            await asyncio.sleep(60)

def stop_proxy():
    XrayManager.stop()

# ============================================================
# ENTRY POINT
# ============================================================
async def main():
    log.info("🚀 Proxy Manager v6.0 запуск...")

    installed = await XrayManager.ensure_installed()
    if not installed:
        log.error("❌ Xray не установлен. Выход.")
        sys.exit(1)

    success = await ensure_proxy_active()
    if not success:
        log.error("❌ Не удалось активировать прокси.")
        sys.exit(1)

    log.info("✅ Прокси активен! Можно запускать основной сайт.")
    log.info("📡 Запускаю фоновый мониторинг прокси...")

    try:
        await start_proxy_background()
    except KeyboardInterrupt:
        log.info("⛔ Остановка...")
        stop_proxy()

if __name__ == "__main__":
    asyncio.run(main())
