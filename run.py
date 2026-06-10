#!/usr/bin/env python3
"""
Anti-Sliv — Главный файл запуска
=================================
Порядок запуска:
1. Проверяет зависимости (Python + npm)
2. Загружает .env
3. Запускает Proxy Manager v6.0 (находит и активирует лучший прокси через Xray)
4. Инициализирует Key Manager (ротация Gemini ключей)
5. Запускает FastAPI Backend (:8000)
6. Запускает Vite Frontend (:5173)

Использование:
    python run.py              # полный запуск
    python run.py --no-proxy   # без прокси
    python run.py --backend    # только бэкенд
"""

import asyncio
import os
import sys
import subprocess
import signal
import time
import platform
from pathlib import Path
from loguru import logger

# ══════════════════════════════════════════════════════════════
# КОНФИГУРАЦИЯ
# ══════════════════════════════════════════════════════════════

IS_WINDOWS = platform.system() == "Windows"
PROJECT_DIR = Path(__file__).parent
BACKEND_DIR = PROJECT_DIR / "backend"
FRONTEND_DIR = PROJECT_DIR / "frontend"
BACKEND_PORT = 8000
FRONTEND_PORT = 5173

# Логгер
logger.remove()
logger.add(
    sys.stderr,
    format="<green>{time:HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan> — <level>{message}</level>",
    level="INFO",
)
os.makedirs(PROJECT_DIR / "logs", exist_ok=True)
logger.add(
    PROJECT_DIR / "logs" / "launcher_{time:YYYY-MM-DD}.log",
    rotation="1 day",
    retention="7 days",
    level="DEBUG",
)

# Процессы для очистки при выходе
child_processes = []


# ══════════════════════════════════════════════════════════════
# БАННЕР
# ══════════════════════════════════════════════════════════════

def banner():
    print("""
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║          🛡️   A N T I - S L I V                         ║
║                                                          ║
║       Проверь сочинение. Сдай на максимум.              ║
║       AI-powered essay checking for Russian EGE         ║
║       Version 6.0 — Final                               ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
""")


# ══════════════════════════════════════════════════════════════
# ЭТАП 1: ПРОВЕРКА ЗАВИСИМОСТЕЙ
# ══════════════════════════════════════════════════════════════

def check_python():
    """Проверяет Python 3.12+"""
    vi = sys.version_info
    if vi.major < 3 or (vi.major == 3 and vi.minor < 12):
        logger.warning(f"⚠️ Python {vi.major}.{vi.minor} — рекомендуется 3.12+")
    else:
        logger.info(f"✅ Python {vi.major}.{vi.minor}.{vi.micro}")


def install_python_deps():
    """Устанавливает Python зависимости"""
    req_file = BACKEND_DIR / "requirements.txt"
    if not req_file.exists():
        logger.warning("⚠️ requirements.txt не найден")
        return

    logger.info("📦 Установка Python зависимостей...")
    result = subprocess.run(
        [sys.executable, "-m", "pip", "install", "-r", str(req_file), "-q"],
        capture_output=True, text=True,
    )
    if result.returncode == 0:
        logger.info("✅ Python зависимости готовы")
    else:
        logger.error(f"❌ Ошибка: {result.stderr[:200]}")


def load_env():
    """Загружает .env"""
    env_file = BACKEND_DIR / ".env"
    if env_file.exists():
        logger.info("📄 Загружаю .env")
        with open(env_file, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    key, value = line.split("=", 1)
                    os.environ[key.strip()] = value.strip()

        keys = os.environ.get("GEMINI_API_KEYS", "")
        if keys:
            count = len([k for k in keys.split(",") if k.strip()])
            logger.info(f"🔑 Найдено {count} Gemini ключей")
        else:
            single = os.environ.get("GEMINI_API_KEY", "")
            if single:
                logger.info(f"🔑 Найден 1 Gemini ключ: {single[:7]}...{single[-3:]}")
            else:
                logger.warning("⚠️ Gemini ключи не найдены — будет демо-режим")
    else:
        example = BACKEND_DIR / ".env.example"
        if example.exists():
            import shutil
            shutil.copy(example, env_file)
            logger.info("✅ Создан .env из примера")
            load_env()


def check_node():
    """Проверяет Node.js"""
    try:
        result = subprocess.run(["node", "--version"], capture_output=True, text=True, timeout=5)
        logger.info(f"✅ Node.js {result.stdout.strip()}")
        return True
    except (FileNotFoundError, subprocess.TimeoutExpired):
        logger.warning("⚠️ Node.js не найден — фронтенд не запустится")
        return False


def install_node_deps():
    """Устанавливает npm зависимости"""
    if not FRONTEND_DIR.exists():
        logger.warning("⚠️ Frontend папка не найдена")
        return False

    node_modules = FRONTEND_DIR / "node_modules"
    if not node_modules.exists():
        logger.info("📦 Установка npm зависимостей...")
        npm = "npm.cmd" if IS_WINDOWS else "npm"
        result = subprocess.run([npm, "install"], cwd=FRONTEND_DIR, capture_output=True, text=True)
        if result.returncode == 0:
            logger.info("✅ npm зависимости готовы")
            return True
        else:
            logger.error(f"❌ npm install failed: {result.stderr[:200]}")
            return False
    return True


# ══════════════════════════════════════════════════════════════
# ЭТАП 2: PROXY MANAGER
# ══════════════════════════════════════════════════════════════

async def run_proxy_manager():
    """Запускает Proxy Manager v6.0"""
    logger.info("🌐 Этап: Proxy Manager v6.0...")

    try:
        sys.path.insert(0, str(BACKEND_DIR / "app" / "proxy"))
        from proxy_manager import XrayManager, ensure_proxy_active

        installed = await XrayManager.ensure_installed()
        if not installed:
            logger.warning("⚠️ Xray не установлен — работаю без прокси")
            return False

        success = await ensure_proxy_active()
        if success:
            logger.info("✅ Прокси активен!")
            return True
        else:
            logger.warning("⚠️ Не удалось активировать прокси")
            return False

    except ImportError:
        logger.warning("⚠️ proxy_manager.py не найден — без прокси")
        return False
    except Exception as e:
        logger.error(f"❌ Ошибка Proxy Manager: {e}")
        return False


async def run_proxy_monitoring():
    """Фоновый мониторинг прокси (переключение при проблемах)"""
    try:
        sys.path.insert(0, str(BACKEND_DIR / "app" / "proxy"))
        from proxy_manager import start_proxy_background
        await start_proxy_background()
    except asyncio.CancelledError:
        pass
    except Exception as e:
        logger.error(f"❌ Ошибка мониторинга прокси: {e}")


# ══════════════════════════════════════════════════════════════
# ЭТАП 3: KEY MANAGER
# ══════════════════════════════════════════════════════════════

def init_key_manager():
    """Инициализирует Key Manager с ротацией ключей"""
    logger.info("🔑 Этап: Key Manager...")

    try:
        sys.path.insert(0, str(BACKEND_DIR))
        from app.services.key_manager import get_key_manager

        km = get_key_manager()
        logger.info(f"✅ Key Manager: {km.available_count()} ключей доступно")
        logger.info(f"📊 Статус ключей:\n{km.status()}")
        return km

    except Exception as e:
        logger.error(f"❌ Key Manager: {e}")
        return None


# ══════════════════════════════════════════════════════════════
# ЭТАП 4: BACKEND SERVER
# ══════════════════════════════════════════════════════════════

def start_backend():
    """Запускает FastAPI Backend"""
    logger.info(f"🚀 Этап: Backend на http://0.0.0.0:{BACKEND_PORT}")

    env = os.environ.copy()
    env["PYTHONPATH"] = str(BACKEND_DIR)

    cmd = [
        sys.executable, "-m", "uvicorn",
        "app.main:app",
        "--host", "0.0.0.0",
        "--port", str(BACKEND_PORT),
        "--reload",
    ]

    process = subprocess.Popen(cmd, cwd=BACKEND_DIR, env=env)
    child_processes.append(process)
    time.sleep(2)
    return process


# ══════════════════════════════════════════════════════════════
# ЭТАП 5: FRONTEND SERVER
# ══════════════════════════════════════════════════════════════

def start_frontend():
    """Запускает Vite Frontend"""
    logger.info(f"🎨 Этап: Frontend на http://localhost:{FRONTEND_PORT}")

    npm = "npm.cmd" if IS_WINDOWS else "npm"
    cmd = [npm, "run", "dev", "--", "--host", "--port", str(FRONTEND_PORT)]

    process = subprocess.Popen(cmd, cwd=FRONTEND_DIR)
    child_processes.append(process)
    time.sleep(2)
    return process


# ══════════════════════════════════════════════════════════════
# ОСТАНОВКА
# ══════════════════════════════════════════════════════════════

def stop_proxy():
    """Останавливает Proxy Manager (Xray)"""
    try:
        sys.path.insert(0, str(BACKEND_DIR / "app" / "proxy"))
        from proxy_manager import stop_proxy as _stop
        _stop()
        logger.info("🛑 Proxy Manager остановлен")
    except Exception:
        pass


def shutdown(sig, frame):
    """Корректная остановка всех процессов"""
    logger.info("⛔ Остановка всех серверов...")

    for proc in child_processes:
        if proc and proc.poll() is None:
            logger.info(f"   Остановка PID {proc.pid}...")
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()

    stop_proxy()
    logger.info("✅ Все серверы остановлены")
    sys.exit(0)


# ══════════════════════════════════════════════════════════════
# ГЛАВНАЯ ФУНКЦИЯ
# ══════════════════════════════════════════════════════════════

async def main_async(args):
    """Асинхронный запуск всех этапов"""

    banner()

    # 1. Зависимости
    logger.info("🔍 Этап 1/5: Проверка зависимостей...")
    check_python()
    install_python_deps()
    load_env()
    check_node()
    install_node_deps()

    # 2. Proxy Manager
    if not args.no_proxy:
        logger.info("🔍 Этап 2/5: Proxy Manager v6.0...")
        proxy_ok = await run_proxy_manager()
        if proxy_ok:
            asyncio.create_task(run_proxy_monitoring())
    else:
        logger.info("⏭️ Этап 2/5: Пропускаю Proxy Manager (--no-proxy)")

    # 3. Key Manager
    logger.info("🔍 Этап 3/5: Key Manager...")
    init_key_manager()

    # 4. Backend
    logger.info("🔍 Этап 4/5: Backend...")
    backend_proc = start_backend()

    # 5. Frontend
    frontend_proc = None
    if not args.backend_only:
        logger.info("🔍 Этап 5/5: Frontend...")
        frontend_proc = start_frontend()

    return backend_proc, frontend_proc


def main():
    """Точка входа"""
    import argparse

    parser = argparse.ArgumentParser(description="Anti-Sliv Launcher v6.0")
    parser.add_argument("--no-proxy", action="store_true", help="Не запускать Proxy Manager")
    parser.add_argument("--backend-only", action="store_true", help="Только бэкенд, без фронтенда")
    args = parser.parse_args()

    # Запуск асинхронной части
    backend_proc, frontend_proc = asyncio.run(main_async(args))

    # Регистрация обработчиков сигналов
    signal.signal(signal.SIGINT, shutdown)
    signal.signal(signal.SIGTERM, shutdown)

    # Финальное сообщение
    print("\n" + "=" * 60)
    logger.info("🎉 Anti-Sliv запущен успешно!")
    logger.info(f"   📡 Backend API:  http://localhost:{BACKEND_PORT}")
    logger.info(f"   📡 API Docs:     http://localhost:{BACKEND_PORT}/docs")
    if frontend_proc:
        logger.info(f"   🌐 Frontend:     http://localhost:{FRONTEND_PORT}")
    logger.info("   ⛔ Ctrl+C для остановки")
    print("=" * 60 + "\n")

    # Ждём завершения
    try:
        backend_proc.wait()
    except KeyboardInterrupt:
        shutdown(signal.SIGINT, None)


if __name__ == "__main__":
    main()
