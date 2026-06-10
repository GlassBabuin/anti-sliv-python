#!/usr/bin/env python3
"""
Anti-Sliv — Главный файл запуска
=================================
1. Запускает Proxy Manager (активирует прокси через Xray)
2. Инициализирует ротацию ключей Gemini
3. Запускает FastAPI сервер
4. Запускает фронтенд (npm run dev)

Использование:
    python main.py              # полный запуск
    python main.py --no-proxy   # без прокси
    python main.py --backend-only  # только бэкенд
"""

import asyncio
import os
import sys
import subprocess
import time
import signal
import platform
from pathlib import Path
from loguru import logger

# ══════════════════════════════════════════════════════════════
# КОНФИГУРАЦИЯ
# ══════════════════════════════════════════════════════════════

PROJECT_ROOT = Path(__file__).parent
BACKEND_PORT = 8000
FRONTEND_PORT = 5173
IS_WINDOWS = platform.system() == "Windows"

logger.remove()
logger.add(
    sys.stderr,
    format="<green>{time:HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan> - <level>{message}</level>",
    level="INFO",
)
os.makedirs(PROJECT_ROOT / "logs", exist_ok=True)
logger.add(
    PROJECT_ROOT / "logs" / "main_{time:YYYY-MM-DD}.log",
    rotation="1 day",
    retention="30 days",
    level="DEBUG",
    encoding="utf-8",
)

# ══════════════════════════════════════════════════════════════
# ПРОВЕРКА ЗАВИСИМОСТЕЙ
# ══════════════════════════════════════════════════════════════

def check_python_deps():
    """Проверяет и устанавливает Python зависимости."""
    required = {
        "fastapi": "fastapi",
        "uvicorn": "uvicorn",
        "pydantic": "pydantic",
        "pydantic-settings": "pydantic_settings",
        "aiosqlite": "aiosqlite",
        "SQLAlchemy": "sqlalchemy",
        "greenlet": "greenlet",
        "loguru": "loguru",
        "bcrypt": "bcrypt",
        "PyJWT": "jwt",
        "aiohttp": "aiohttp",
        "aiohttp-socks": "aiohttp_socks",
        "python-socks": "python_socks",
        "PySocks": "socks",
        "google-api-core": "google.api_core",
    }
    missing = []
    for package_name, import_name in required.items():
        try:
            __import__(import_name)
        except ImportError:
            missing.append(package_name)

    if missing:
        logger.info(f"📦 Устанавливаю: {', '.join(missing)}")
        subprocess.check_call(
            [sys.executable, "-m", "pip", "install", *missing, "-q"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        logger.info("✅ Зависимости установлены")


def check_node():
    """Проверяет наличие Node.js."""
    try:
        result = subprocess.run(
            ["node", "--version"],
            capture_output=True, text=True, timeout=5
        )
        version = result.stdout.strip()
        logger.info(f"✅ Node.js {version}")
        return True
    except (FileNotFoundError, subprocess.TimeoutExpired):
        logger.warning("⚠️ Node.js не найден — фронтенд не запустится")
        return False


def check_npm_deps():
    """Проверяет и устанавливает npm зависимости."""
    frontend_dir = PROJECT_ROOT.parent / "frontend"
    if not frontend_dir.exists():
        logger.warning(f"⚠️ Папка frontend не найдена: {frontend_dir}")
        return False

    node_modules = frontend_dir / "node_modules"
    if not node_modules.exists():
        logger.info("📦 Устанавливаю npm зависимости...")
        subprocess.run(
            ["npm", "install"],
            cwd=frontend_dir,
            check=True,
        )
        logger.info("✅ npm зависимости установлены")
    return True


def _normalize_env_value(value: str) -> str:
    """Нормализует значения, случайно вставленные как markdown-ссылки [url](url)."""
    import re

    value = value.strip()
    match = re.fullmatch(r"\[(.*?)\]\((.*?)\)", value)
    if match:
        return match.group(2).strip()
    return value


def load_env():
    """Загружает .env файл."""
    env_file = PROJECT_ROOT / ".env"
    if env_file.exists():
        logger.info(f"📄 Загружаю .env: {env_file}")
        with open(env_file, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    key, value = line.split("=", 1)
                    key = key.strip()
                    value = _normalize_env_value(value)
                    if key in os.environ and os.environ[key].strip():
                        continue
                    if value:
                        os.environ[key] = value
    else:
        logger.warning("⚠️ .env не найден — создаю из .env.example")
        example = PROJECT_ROOT / ".env.example"
        if example.exists():
            import shutil
            shutil.copy(example, env_file)
            logger.info(f"✅ Создан .env из примера. Заполни GEMINI_API_KEYS!")
        else:
            logger.error("❌ Нет ни .env, ни .env.example!")


# ══════════════════════════════════════════════════════════════
# PROXY MANAGER
# ══════════════════════════════════════════════════════════════

async def start_proxy_manager():
    """Запускает Proxy Manager v6.0 — находит и активирует лучший прокси."""
    try:
        sys.path.insert(0, str(PROJECT_ROOT / "app" / "proxy"))
        from proxy_manager import XrayManager, ensure_proxy_active

        logger.info("🌐 Запускаю Proxy Manager v6.0...")

        # Проверяем Xray
        installed = await XrayManager.ensure_installed()
        if not installed:
            logger.warning("⚠️ Xray не установлен — работаю без прокси")
            return False

        # Активируем прокси
        success = await ensure_proxy_active()
        if success:
            logger.info("✅ Прокси активен!")
        else:
            logger.warning("⚠️ Не удалось активировать прокси — работаю напрямую")

        return success
    except Exception as e:
        logger.error(f"❌ Ошибка Proxy Manager: {e}")
        return False


async def start_proxy_monitoring():
    """Фоновый мониторинг прокси (переключение при проблемах)."""
    try:
        sys.path.insert(0, str(PROJECT_ROOT / "app" / "proxy"))
        from proxy_manager import start_proxy_background
        await start_proxy_background()
    except asyncio.CancelledError:
        logger.info("🛑 Мониторинг прокси остановлен")
    except Exception as e:
        logger.error(f"❌ Ошибка мониторинга: {e}")


# ══════════════════════════════════════════════════════════════
# BACKEND SERVER
# ══════════════════════════════════════════════════════════════

def start_backend():
    """Запускает FastAPI сервер."""
    logger.info(f"🚀 Запускаю Backend на http://0.0.0.0:{BACKEND_PORT}")

    os.environ["PYTHONPATH"] = str(PROJECT_ROOT)

    cmd = [
        sys.executable, "-m", "uvicorn",
        "app.main:app",
        "--host", "0.0.0.0",
        "--port", str(BACKEND_PORT),
        "--reload",
        "--log-level", "info",
    ]

    process = subprocess.Popen(
        cmd,
        cwd=PROJECT_ROOT,
        env=os.environ.copy(),
    )
    return process


# ══════════════════════════════════════════════════════════════
# FRONTEND SERVER
# ══════════════════════════════════════════════════════════════

def start_frontend():
    """Запускает Vite dev сервер."""
    frontend_dir = PROJECT_ROOT.parent / "frontend"
    if not frontend_dir.exists():
        logger.warning("⚠️ Frontend не найден")
        return None

    logger.info(f"🎨 Запускаю Frontend на http://localhost:{FRONTEND_PORT}")

    npm_cmd = "npm.cmd" if IS_WINDOWS else "npm"
    cmd = [npm_cmd, "run", "dev", "--", "--port", str(FRONTEND_PORT)]

    process = subprocess.Popen(
        cmd,
        cwd=frontend_dir,
        env=os.environ.copy(),
    )
    return process


# ══════════════════════════════════════════════════════════════
# ГЛАВНЫЙ ЗАПУСК
# ══════════════════════════════════════════════════════════════

async def main_async(no_proxy=False, backend_only=False):
    """Асинхронная часть запуска."""

    # 1. Проверка зависимостей
    logger.info("🔍 Проверка зависимостей...")
    check_python_deps()
    load_env()

    # 2. Proxy Manager
    if not no_proxy:
        proxy_ok = await start_proxy_manager()
        if proxy_ok:
            # Запускаем фоновый мониторинг
            asyncio.create_task(start_proxy_monitoring())
    else:
        logger.info("⏭️ Пропускаю Proxy Manager (--no-proxy)")

    # 3. Проверка ротации ключей
    from app.services.key_manager import get_key_manager
    try:
        km = get_key_manager()
        logger.info(f"🔑 Key Manager: {km.available_count()} ключей доступно")
        logger.info(f"📊 Статус ключей:\n{km.status()}")
    except RuntimeError as e:
        logger.warning(f"⚠️ {e}")
        logger.info("💡 Работаем в демо-режиме (без AI)")

    return backend_only


def main():
    """Точка входа."""
    import argparse

    parser = argparse.ArgumentParser(description="Anti-Sliv Launcher")
    parser.add_argument("--no-proxy", action="store_true", help="Не запускать Proxy Manager")
    parser.add_argument("--backend-only", action="store_true", help="Только бэкенд, без фронтенда")
    args = parser.parse_args()

    print("""
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║          🛡️  ANTI-SLIV — Premium AI Essay Checker        ║
║                                                          ║
║       Проверь сочинение. Сдай на максимум.               ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
    """)

    # Запуск асинхронной части
    backend_only = asyncio.run(main_async(
        no_proxy=args.no_proxy,
        backend_only=args.backend_only,
    ))

    # Запуск серверов
    backend_proc = start_backend()
    time.sleep(2)  # Даем бэкенду время на старт

    frontend_proc = None
    if not backend_only:
        check_node()
        if check_npm_deps():
            frontend_proc = start_frontend()

    # Обработка сигналов
    processes = [backend_proc, frontend_proc]

    def signal_handler(sig, frame):
        logger.info("⛔ Остановка всех серверов...")
        for proc in processes:
            if proc and proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    proc.kill()
        sys.exit(0)

    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    # Ждём завершения
    logger.info("🎉 Все серверы запущены!")
    logger.info(f"   📡 Backend:  http://localhost:{BACKEND_PORT}")
    logger.info(f"   📡 API Docs: http://localhost:{BACKEND_PORT}/docs")
    if frontend_proc:
        logger.info(f"   🌐 Frontend: http://localhost:{FRONTEND_PORT}")
    logger.info("   Нажмите Ctrl+C для остановки.")

    # Мониторинг процессов
    try:
        backend_proc.wait()
    except KeyboardInterrupt:
        signal_handler(signal.SIGINT, None)


if __name__ == "__main__":
    main()
