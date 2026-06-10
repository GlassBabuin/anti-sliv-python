#!/usr/bin/env python3
"""
Robust Proxy Manager for Gemini access from restricted networks.

Capabilities:
- Downloads Xray automatically if missing
- Parses VLESS subscription links (Reality / Vision / TCP)
- Starts local SOCKS5 tunnel via Xray
- Probes multiple nodes against the Gemini API
- Picks the fastest working node
- Exports HTTP(S)_PROXY / ALL_PROXY for the current process
- Periodically re-checks health and rotates when needed

The implementation intentionally prefers reliability over feature breadth.
Current production focus: VLESS Reality TCP nodes from vpnd.io subscriptions.
"""

from __future__ import annotations

import asyncio
import io
import json
import os
import platform
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
import zipfile
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

import aiohttp
from aiohttp import ClientTimeout
from aiohttp_socks import ProxyConnector
import requests

import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
log = logging.getLogger("ProxyManager")

# ---------------------------------------------------------------------------
# Paths / constants
# ---------------------------------------------------------------------------

PROXY_DIR = Path(__file__).resolve().parent
BACKEND_DIR = PROXY_DIR.parent.parent
LOG_DIR = BACKEND_DIR / "logs"
LOG_DIR.mkdir(parents=True, exist_ok=True)
BIN_DIR = PROXY_DIR / ".xray"
BIN_DIR.mkdir(parents=True, exist_ok=True)
CONFIG_DIR = Path(os.getenv("ANTISLIV_PROXY_RUNTIME_DIR") or (Path(tempfile.gettempdir()) / "antisliv_proxy_runtime"))
CONFIG_DIR.mkdir(parents=True, exist_ok=True)

IS_WINDOWS = platform.system().lower() == "windows"
XRAY_BIN = BIN_DIR / ("xray.exe" if IS_WINDOWS else "xray")
XRAY_CONFIG = CONFIG_DIR / "xray_active.json"
XRAY_LOG = LOG_DIR / "proxy_manager.log"
GEOIP_FILE = BIN_DIR / "geoip.dat"
GEOSITE_FILE = BIN_DIR / "geosite.dat"

DEFAULT_SOCKS_PORT = 10808
DEFAULT_TEST_TIMEOUT = 12
DEFAULT_MONITOR_INTERVAL = 300
DEFAULT_MAX_NODES = 20
DEFAULT_PARALLEL_PROBES = 4

GEMINI_MODELS_URL = "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key={key}"
GEMINI_GENERATE_URL = (
    "https://generativelanguage.googleapis.com/v1beta/"
    "models/gemini-2.5-flash:generateContent?key={key}"
)

_XRAY_PROCESS: subprocess.Popen | None = None
_ACTIVE_NODE: "ProxyNode | None" = None
_ACTIVE_SOCKS_PORT: int | None = None
_PROXY_LOCK = asyncio.Lock()


# ---------------------------------------------------------------------------
# Data models
# ---------------------------------------------------------------------------

@dataclass(slots=True)
class ProxyNode:
    protocol: str
    host: str
    port: int
    uuid: str = ""
    method: str = ""
    password: str = ""
    network: str = "tcp"
    security: str = "none"
    flow: str = ""
    sni: str = ""
    fingerprint: str = "chrome"
    public_key: str = ""
    short_id: str = ""
    spider_x: str = "/"
    name: str = ""
    raw: str = ""

    @property
    def label(self) -> str:
        base = self.name or self.host
        return f"{base} [{self.protocol.upper()}:{self.port}]"


@dataclass(slots=True)
class ProbeResult:
    node: ProxyNode
    ok: bool
    latency_ms: float
    error: str = ""


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _gemini_keys() -> list[str]:
    keys: list[str] = []
    seen: set[str] = set()

    multi = (os.getenv("GEMINI_API_KEYS") or "").strip()
    if multi:
        for key in multi.split(","):
            key = key.strip()
            if key and key not in seen:
                seen.add(key)
                keys.append(key)

    single = (os.getenv("GEMINI_API_KEY") or "").strip()
    if single and single not in seen:
        keys.append(single)

    return keys


def _first_gemini_key() -> str:
    keys = _gemini_keys()
    return keys[0] if keys else ""


def _mask_key(key: str) -> str:
    if len(key) < 12:
        return "***"
    return f"{key[:6]}...{key[-4:]}"


def _download_text(url: str, timeout: int = 20) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Anti-Sliv Proxy Manager"})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read().decode("utf-8", "ignore")


def _find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def _wait_for_local_port(port: int, timeout: float = 5.0) -> bool:
    deadline = time.time() + timeout
    while time.time() < deadline:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(0.5)
            try:
                sock.connect(("127.0.0.1", port))
                return True
            except OSError:
                time.sleep(0.15)
    return False


def _clear_proxy_env() -> None:
    for key in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"):
        os.environ.pop(key, None)


def _set_proxy_env(port: int) -> None:
    proxy_url = f"socks5h://127.0.0.1:{port}"
    os.environ["HTTP_PROXY"] = proxy_url
    os.environ["HTTPS_PROXY"] = proxy_url
    os.environ["ALL_PROXY"] = proxy_url
    os.environ["http_proxy"] = proxy_url
    os.environ["https_proxy"] = proxy_url
    os.environ["all_proxy"] = proxy_url


def _runtime_log_handle():
    return open(XRAY_LOG, "a", encoding="utf-8")


def _build_xray_config(node: ProxyNode, socks_port: int) -> dict:
    if node.protocol == "vless":
        stream_settings: dict = {
            "network": node.network or "tcp",
            "security": node.security or "none",
        }

        if node.security == "reality":
            stream_settings["realitySettings"] = {
                "serverName": node.sni,
                "fingerprint": node.fingerprint or "chrome",
                "publicKey": node.public_key,
                "shortId": node.short_id,
                "spiderX": node.spider_x or "/",
                "show": False,
            }
        elif node.security == "tls":
            stream_settings["tlsSettings"] = {
                "serverName": node.sni or node.host,
                "fingerprint": node.fingerprint or "chrome",
            }

        return {
            "log": {"loglevel": "warning"},
            "inbounds": [
                {
                    "tag": "socks-in",
                    "listen": "127.0.0.1",
                    "port": socks_port,
                    "protocol": "socks",
                    "settings": {"auth": "noauth", "udp": False},
                }
            ],
            "outbounds": [
                {
                    "tag": "proxy",
                    "protocol": "vless",
                    "settings": {
                        "vnext": [
                            {
                                "address": node.host,
                                "port": node.port,
                                "users": [
                                    {
                                        "id": node.uuid,
                                        "encryption": "none",
                                        **({"flow": node.flow} if node.flow else {}),
                                    }
                                ],
                            }
                        ]
                    },
                    "streamSettings": stream_settings,
                }
            ],
        }

    if node.protocol == "socks5":
        return {
            "log": {"loglevel": "warning"},
            "inbounds": [
                {
                    "tag": "socks-in",
                    "listen": "127.0.0.1",
                    "port": socks_port,
                    "protocol": "socks",
                    "settings": {"auth": "noauth", "udp": False},
                }
            ],
            "outbounds": [
                {
                    "tag": "proxy",
                    "protocol": "socks",
                    "settings": {
                        "servers": [
                            {
                                "address": node.host,
                                "port": node.port,
                                **({"users": [{"user": node.method, "pass": node.password}]} if node.password else {}),
                            }
                        ]
                    },
                }
            ],
        }

    raise ValueError(f"Unsupported proxy protocol: {node.protocol}")


def parse_vless(link: str) -> Optional[ProxyNode]:
    if not link.startswith("vless://"):
        return None

    try:
        parsed = urllib.parse.urlparse(link)
        q = urllib.parse.parse_qs(parsed.query)
        return ProxyNode(
            protocol="vless",
            host=parsed.hostname or "",
            port=parsed.port or 443,
            uuid=urllib.parse.unquote(parsed.username or ""),
            network=q.get("type", ["tcp"])[0],
            security=q.get("security", ["none"])[0],
            flow=q.get("flow", [""])[0],
            sni=q.get("sni", [""])[0],
            fingerprint=q.get("fp", ["chrome"])[0],
            public_key=q.get("pbk", [""])[0],
            short_id=q.get("sid", [""])[0],
            spider_x=urllib.parse.unquote(q.get("spx", ["/"])[0] or "/"),
            name=urllib.parse.unquote(parsed.fragment or "").strip(),
            raw=link,
        )
    except Exception as exc:
        log.warning(f"Skipping invalid VLESS link: {exc}")
        return None


def parse_ss(link: str) -> Optional[ProxyNode]:
    if not link.startswith("ss://"):
        return None

    try:
        body = link[5:]
        frag = ""
        if "#" in body:
            body, frag = body.split("#", 1)
        name = urllib.parse.unquote(frag)

        if "@" not in body:
            decoded = body
            if "?" in decoded:
                decoded = decoded.split("?", 1)[0]
            decoded = decoded + "=" * (-len(decoded) % 4)
            import base64
            decoded = base64.urlsafe_b64decode(decoded.encode()).decode()
            creds, server = decoded.rsplit("@", 1)
        else:
            creds, server = body.rsplit("@", 1)
            if ":" not in creds:
                creds = creds + "=" * (-len(creds) % 4)
                import base64
                creds = base64.urlsafe_b64decode(creds.encode()).decode()

        method, password = creds.split(":", 1)
        host, port_str = server.split(":", 1)
        return ProxyNode(
            protocol="socks5",
            host=host,
            port=int(port_str),
            method=method,
            password=password,
            name=name,
            raw=link,
        )
    except Exception as exc:
        log.warning(f"Skipping invalid SS link: {exc}")
        return None


def _load_subscription_nodes() -> list[ProxyNode]:
    nodes: list[ProxyNode] = []

    vless_url = (os.getenv("PROXY_SUBSCRIPTION_VLESS") or "").strip()
    ss_url = (os.getenv("PROXY_SUBSCRIPTION_SS") or "").strip()

    if vless_url:
        try:
            lines = _download_text(vless_url).splitlines()
            parsed = [parse_vless(line.strip()) for line in lines if line.strip().startswith("vless://")]
            nodes.extend([node for node in parsed if node])
            log.info(f"Loaded {len([node for node in parsed if node])} VLESS nodes from subscription")
        except Exception as exc:
            log.error(f"Failed to load VLESS subscription: {exc}")

    if ss_url:
        try:
            lines = _download_text(ss_url).splitlines()
            parsed = [parse_ss(line.strip()) for line in lines if line.strip().startswith("ss://")]
            nodes.extend([node for node in parsed if node])
            log.info(f"Loaded {len([node for node in parsed if node])} SS nodes from subscription")
        except Exception as exc:
            log.error(f"Failed to load SS subscription: {exc}")

    return nodes


# ---------------------------------------------------------------------------
# Xray manager
# ---------------------------------------------------------------------------

class XrayManager:
    """Small helper around the local Xray binary."""

    @classmethod
    def _asset_name(cls) -> str:
        system = platform.system().lower()
        machine = platform.machine().lower()

        if system == "linux":
            if machine in {"x86_64", "amd64"}:
                return "Xray-linux-64.zip"
            if machine in {"aarch64", "arm64"}:
                return "Xray-linux-arm64-v8a.zip"
        elif system == "windows":
            if machine in {"x86_64", "amd64"}:
                return "Xray-windows-64.zip"
        elif system == "darwin":
            if machine in {"arm64", "aarch64"}:
                return "Xray-macos-arm64-v8a.zip"
            if machine in {"x86_64", "amd64"}:
                return "Xray-macos-64.zip"

        raise RuntimeError(f"Unsupported platform for Xray: {system}/{machine}")

    @classmethod
    async def ensure_installed(cls) -> bool:
        if XRAY_BIN.exists() and os.access(XRAY_BIN, os.X_OK):
            return True

        try:
            asset = cls._asset_name()
            url = f"https://github.com/XTLS/Xray-core/releases/latest/download/{asset}"
            log.info(f"Downloading Xray release: {asset}")
            await asyncio.to_thread(cls._download_and_extract, url)
            if XRAY_BIN.exists():
                os.chmod(XRAY_BIN, 0o755)
                log.info(f"Xray installed: {XRAY_BIN}")
                return True
            log.error("Xray download finished but binary is still missing")
            return False
        except Exception as exc:
            log.error(f"Failed to install Xray: {exc}")
            return False

    @classmethod
    def _download_and_extract(cls, url: str) -> None:
        req = urllib.request.Request(url, headers={"User-Agent": "Anti-Sliv Proxy Manager"})
        with urllib.request.urlopen(req, timeout=90) as response:
            payload = response.read()

        with zipfile.ZipFile(io.BytesIO(payload)) as archive:
            wanted = {"xray", "xray.exe", "geoip.dat", "geosite.dat"}
            for member in archive.namelist():
                if member.endswith("/"):
                    continue
                base = Path(member).name
                if base not in wanted:
                    continue
                target = BIN_DIR / base
                target.write_bytes(archive.read(member))

    @classmethod
    def start(cls, node: ProxyNode, socks_port: int, persistent: bool = False) -> subprocess.Popen:
        config = _build_xray_config(node, socks_port)
        config_path = XRAY_CONFIG if persistent else CONFIG_DIR / f"probe_{socks_port}.json"
        config_path.write_text(json.dumps(config, ensure_ascii=False), encoding="utf-8")

        stdout = _runtime_log_handle()
        stderr = subprocess.STDOUT

        process = subprocess.Popen(
            [str(XRAY_BIN), "run", "-config", str(config_path)],
            stdout=stdout,
            stderr=stderr,
            cwd=str(BIN_DIR),
        )
        return process

    @classmethod
    def stop(cls, process: subprocess.Popen | None) -> None:
        if not process or process.poll() is not None:
            return
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()


# ---------------------------------------------------------------------------
# Probe / validation
# ---------------------------------------------------------------------------

def _proxy_dict_for_port(port: int) -> dict[str, str]:
    proxy_url = f"socks5h://127.0.0.1:{port}"
    return {"http": proxy_url, "https": proxy_url}


def _response_brief(response: requests.Response) -> str:
    text = (response.text or "").replace("\n", " ")[:200]
    return f"HTTP {response.status_code}: {text}"


def _requests_get(url: str, timeout_sec: int, *, proxies: dict[str, str] | None = None, trust_env: bool = False) -> requests.Response:
    session = requests.Session()
    session.trust_env = trust_env
    try:
        return session.get(url, timeout=timeout_sec, proxies=proxies)
    finally:
        session.close()


def _requests_post(url: str, payload: dict, timeout_sec: int, *, proxies: dict[str, str] | None = None, trust_env: bool = False) -> requests.Response:
    session = requests.Session()
    session.trust_env = trust_env
    try:
        return session.post(url, json=payload, timeout=timeout_sec, proxies=proxies)
    finally:
        session.close()


async def _gemini_models_check_direct(timeout_sec: int = DEFAULT_TEST_TIMEOUT) -> tuple[bool, float, str]:
    keys = _gemini_keys()
    if not keys:
        return False, 0.0, "Gemini API key is missing"

    started = time.perf_counter()
    errors: list[str] = []
    for idx, key in enumerate(keys, 1):
        url = GEMINI_MODELS_URL.format(key=key)
        try:
            response = await asyncio.to_thread(_requests_get, url, timeout_sec, trust_env=False)
            elapsed = (time.perf_counter() - started) * 1000
            body = response.text
            if response.status_code == 200 and '"models"' in body:
                return True, elapsed, ""
            brief = _response_brief(response)
            errors.append(f"key#{idx} {brief}")
            if "User location is not supported for the API use" in body:
                return False, elapsed, f"key#{idx} {brief}"
        except Exception as exc:
            errors.append(f"key#{idx} {exc}")
            if any(token in str(exc).lower() for token in ("timed out", "timeout", "connection refused", "connection reset")):
                elapsed = (time.perf_counter() - started) * 1000
                return False, elapsed, f"key#{idx} {exc}"

    elapsed = (time.perf_counter() - started) * 1000
    return False, elapsed, "; ".join(errors[:3])


async def _gemini_models_check_with_env_proxy(timeout_sec: int = DEFAULT_TEST_TIMEOUT) -> tuple[bool, float, str]:
    keys = _gemini_keys()
    if not keys:
        return False, 0.0, "Gemini API key is missing"

    started = time.perf_counter()
    errors: list[str] = []
    for idx, key in enumerate(keys, 1):
        url = GEMINI_MODELS_URL.format(key=key)
        try:
            response = await asyncio.to_thread(_requests_get, url, timeout_sec, trust_env=True)
            elapsed = (time.perf_counter() - started) * 1000
            body = response.text
            if response.status_code == 200 and '"models"' in body:
                return True, elapsed, ""
            brief = _response_brief(response)
            errors.append(f"key#{idx} {brief}")
            if "User location is not supported for the API use" in body:
                return False, elapsed, f"key#{idx} {brief}"
        except Exception as exc:
            errors.append(f"key#{idx} {exc}")
            if any(token in str(exc).lower() for token in ("timed out", "timeout", "connection refused", "connection reset")):
                elapsed = (time.perf_counter() - started) * 1000
                return False, elapsed, f"key#{idx} {exc}"

    elapsed = (time.perf_counter() - started) * 1000
    return False, elapsed, "; ".join(errors[:3])


async def _gemini_models_check_via_socks(port: int, timeout_sec: int = DEFAULT_TEST_TIMEOUT) -> tuple[bool, float, str]:
    keys = _gemini_keys()
    if not keys:
        return False, 0.0, "Gemini API key is missing"

    started = time.perf_counter()
    errors: list[str] = []
    for idx, key in enumerate(keys, 1):
        url = GEMINI_MODELS_URL.format(key=key)
        try:
            response = await asyncio.to_thread(
                _requests_get,
                url,
                timeout_sec,
                proxies=_proxy_dict_for_port(port),
                trust_env=False,
            )
            elapsed = (time.perf_counter() - started) * 1000
            body = response.text
            if response.status_code == 200 and '"models"' in body:
                return True, elapsed, ""
            brief = _response_brief(response)
            errors.append(f"key#{idx} {brief}")
            if "User location is not supported for the API use" in body:
                return False, elapsed, f"key#{idx} {brief}"
        except Exception as exc:
            errors.append(f"key#{idx} {exc}")
            if any(token in str(exc).lower() for token in ("timed out", "timeout", "connection refused", "connection reset")):
                elapsed = (time.perf_counter() - started) * 1000
                return False, elapsed, f"key#{idx} {exc}"

    elapsed = (time.perf_counter() - started) * 1000
    return False, elapsed, "; ".join(errors[:3])


async def _gemini_generate_check_via_socks(port: int, timeout_sec: int = 20) -> tuple[bool, str]:
    keys = _gemini_keys()
    if not keys:
        return False, "Gemini API key is missing"

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": "Ответь одним словом: работает"
                    }
                ]
            }
        ]
    }

    errors: list[str] = []
    for idx, key in enumerate(keys, 1):
        url = GEMINI_GENERATE_URL.format(key=key)
        try:
            response = await asyncio.to_thread(
                _requests_post,
                url,
                payload,
                timeout_sec,
                proxies=_proxy_dict_for_port(port),
                trust_env=False,
            )
        except Exception as exc:
            errors.append(f"key#{idx} {exc}")
            if any(token in str(exc).lower() for token in ("timed out", "timeout", "connection refused", "connection reset")):
                return False, f"key#{idx} {exc}"
            continue

        text = response.text
        if response.status_code != 200:
            brief = _response_brief(response)
            errors.append(f"key#{idx} {brief}")
            if "User location is not supported for the API use" in text:
                return False, f"key#{idx} {brief}"
            if any(token in text.lower() for token in ("quota", "exceeded", "high demand", "resource exhausted", "rate limit")):
                continue
            if response.status_code >= 500:
                continue
            continue

        try:
            data = json.loads(text)
        except json.JSONDecodeError:
            errors.append(f"key#{idx} invalid JSON: {text[:120]}")
            continue

        answer = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
            .strip()
        )
        if answer:
            return True, answer
        errors.append(f"key#{idx} Empty Gemini answer")

    return False, "; ".join(errors[:4])


async def _probe_node(node: ProxyNode) -> ProbeResult:
    socks_port = _find_free_port()
    process: subprocess.Popen | None = None
    try:
        process = XrayManager.start(node, socks_port, persistent=False)
        if not _wait_for_local_port(socks_port, timeout=5.0):
            return ProbeResult(node=node, ok=False, latency_ms=0.0, error="Local SOCKS port did not open")

        ok, latency_ms, error = await _gemini_models_check_via_socks(socks_port)
        return ProbeResult(node=node, ok=ok, latency_ms=latency_ms, error=error)
    except Exception as exc:
        return ProbeResult(node=node, ok=False, latency_ms=0.0, error=str(exc))
    finally:
        XrayManager.stop(process)
        probe_config = CONFIG_DIR / f"probe_{socks_port}.json"
        probe_config.unlink(missing_ok=True)


async def _probe_candidates(nodes: list[ProxyNode]) -> list[ProbeResult]:
    limit = int(os.getenv("PROXY_MAX_NODES", str(DEFAULT_MAX_NODES)))
    parallel = max(1, int(os.getenv("PROXY_PARALLEL_PROBES", str(DEFAULT_PARALLEL_PROBES))))
    candidates = nodes[:limit]
    if not candidates:
        return []

    semaphore = asyncio.Semaphore(parallel)

    async def wrapped(node: ProxyNode) -> ProbeResult:
        async with semaphore:
            result = await _probe_node(node)
            if result.ok:
                log.info(f"Proxy OK: {node.label} — {result.latency_ms:.0f} ms")
            else:
                log.warning(f"Proxy failed: {node.label} — {result.error}")
            return result

    return await asyncio.gather(*(wrapped(node) for node in candidates))


def _has_proxy_env() -> bool:
    return any((os.getenv(name) or "").strip() for name in (
        "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"
    ))


def _log_probe_summary(results: list[ProbeResult]) -> None:
    if not results:
        return

    total = len(results)
    ok_count = sum(1 for r in results if r.ok)
    geo_blocked = sum(1 for r in results if "User location is not supported" in r.error)
    timed_out = sum(1 for r in results if "timed out" in r.error.lower() or "timeout" in r.error.lower())
    failed_other = total - ok_count - geo_blocked - timed_out
    log.info(
        "Probe summary: "
        f"total={total}, ok={ok_count}, geo_blocked={geo_blocked}, "
        f"timeouts={timed_out}, other_failures={failed_other}"
    )


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def ensure_proxy_active() -> bool:
    """Ensure that a working route to Gemini exists.

    Strategy:
    1. Reuse active in-process Xray tunnel if healthy.
    2. Reuse proxy from environment if already configured and healthy.
    3. If direct Gemini access works and PROXY_FORCE is not enabled — use direct route.
    4. Otherwise probe subscription nodes and start local Xray SOCKS tunnel.
    """
    global _XRAY_PROCESS, _ACTIVE_NODE, _ACTIVE_SOCKS_PORT

    async with _PROXY_LOCK:
        # 1. Existing in-process Xray tunnel
        if _XRAY_PROCESS and _XRAY_PROCESS.poll() is None and _ACTIVE_SOCKS_PORT:
            ok, latency_ms, error = await _gemini_models_check_via_socks(_ACTIVE_SOCKS_PORT)
            if ok:
                log.info(
                    f"Existing proxy is healthy: {_ACTIVE_NODE.label if _ACTIVE_NODE else 'unknown'} "
                    f"({latency_ms:.0f} ms)"
                )
                _set_proxy_env(_ACTIVE_SOCKS_PORT)
                return True
            log.warning(f"Existing proxy became unhealthy: {error}")
            stop_proxy()

        key = _first_gemini_key()
        if not key:
            log.warning("Gemini API key is missing — proxy validation skipped")
            return False

        # 2. Reuse proxy from environment (for child processes / inherited setup)
        if _has_proxy_env():
            ok, latency_ms, error = await _gemini_models_check_with_env_proxy()
            if ok:
                log.info(f"Existing proxy from environment is healthy ({latency_ms:.0f} ms)")
                return True
            log.warning(f"Proxy from environment is configured but unhealthy: {error}")

        # 3. Direct access may already work on non-restricted servers
        force_proxy = (os.getenv("PROXY_FORCE") or "").strip().lower() in {"1", "true", "yes", "on"}
        if not force_proxy:
            ok, latency_ms, error = await _gemini_models_check_direct()
            if ok:
                log.info(f"Direct Gemini access works ({latency_ms:.0f} ms) — proxy is not required")
                return True
            log.info(f"Direct Gemini access failed, switching to proxy probing: {error}")
        else:
            log.info("PROXY_FORCE enabled — direct Gemini check skipped")

        # 4. Need to build our own proxy tunnel
        if not await XrayManager.ensure_installed():
            log.error("xray binary is missing and auto-install failed")
            return False

        log.info(f"Using Gemini key pool for proxy checks: {len(_gemini_keys())} keys")
        nodes = _load_subscription_nodes()
        if not nodes:
            log.error("No proxy subscription nodes loaded")
            return False

        max_nodes = min(len(nodes), int(os.getenv('PROXY_MAX_NODES', str(DEFAULT_MAX_NODES))))
        log.info(f"Probing up to {max_nodes} nodes...")
        results = await _probe_candidates(nodes)
        _log_probe_summary(results)
        working = sorted((result for result in results if result.ok), key=lambda item: item.latency_ms)

        if not working:
            log.error("No working proxy nodes were found for Gemini")
            return False

        socks_port = int(os.getenv("PROXY_LOCAL_SOCKS_PORT", str(DEFAULT_SOCKS_PORT)))
        activation_candidates = working[: max(1, int(os.getenv("PROXY_ACTIVATION_CANDIDATES", "3")))]
        last_error = ""

        for candidate in activation_candidates:
            XrayManager.stop(_XRAY_PROCESS)
            _XRAY_PROCESS = XrayManager.start(candidate.node, socks_port, persistent=True)
            if not _wait_for_local_port(socks_port, timeout=6.0):
                stop_proxy()
                last_error = "Winner node started but local SOCKS port did not open"
                log.warning(f"Activation failed for {candidate.node.label}: {last_error}")
                continue

            _ACTIVE_NODE = candidate.node
            _ACTIVE_SOCKS_PORT = socks_port
            _set_proxy_env(socks_port)

            ok, answer = await _gemini_generate_check_via_socks(socks_port)
            if ok:
                log.info(
                    f"Proxy activated: {candidate.node.label} — {candidate.latency_ms:.0f} ms, "
                    f"Gemini answer: {answer!r}"
                )
                return True

            last_error = answer
            log.warning(
                f"Activation test failed for {candidate.node.label}: {answer}"
            )
            stop_proxy()

        log.error(f"Proxy route candidates were found, but activation failed: {last_error}")
        return False


async def start_proxy_background() -> None:
    """Periodic proxy health-check and auto-recovery."""
    interval = int(os.getenv("PROXY_MONITOR_INTERVAL", str(DEFAULT_MONITOR_INTERVAL)))
    log.info(f"Starting proxy monitor loop every {interval}s")

    while True:
        try:
            await asyncio.sleep(interval)
            ok = await ensure_proxy_active()
            if not ok:
                log.warning("Proxy monitor: no active proxy after re-check")
        except asyncio.CancelledError:
            log.info("Proxy monitor cancelled")
            raise
        except Exception as exc:
            log.error(f"Proxy monitor error: {exc}")


def stop_proxy() -> None:
    """Stop current Xray process and clear proxy environment."""
    global _XRAY_PROCESS, _ACTIVE_NODE, _ACTIVE_SOCKS_PORT

    XrayManager.stop(_XRAY_PROCESS)
    _XRAY_PROCESS = None
    _ACTIVE_NODE = None
    _ACTIVE_SOCKS_PORT = None
    _clear_proxy_env()
    XRAY_CONFIG.unlink(missing_ok=True)
    log.info("Proxy stopped")


__all__ = [
    "ProxyNode",
    "ProbeResult",
    "XrayManager",
    "ensure_proxy_active",
    "start_proxy_background",
    "stop_proxy",
    "parse_vless",
    "parse_ss",
]


if __name__ == "__main__":
    async def _main():
        ok = await ensure_proxy_active()
        print(f"PROXY_OK={ok}")
        if ok and _ACTIVE_NODE:
            print(f"ACTIVE_NODE={_ACTIVE_NODE.label}")
            print(f"SOCKS_PORT={_ACTIVE_SOCKS_PORT}")

    asyncio.run(_main())
