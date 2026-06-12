"""
Anti-Sliv Backend — AI-powered essay checking for Russian EGE exam.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger
import sys
import os
import asyncio

# Remove default loguru handler
logger.remove()
logger.add(
    sys.stderr,
    format="<green>{time:HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan> - <level>{message}</level>",
    level="INFO",
)

os.makedirs("logs", exist_ok=True)
logger.add(
    "logs/app_{time:YYYY-MM-DD}.log",
    rotation="1 day",
    retention="30 days",
    level="DEBUG",
    encoding="utf-8",
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.config import get_settings
    from app.db.database import init_db, close_db

    settings = get_settings()
    logger.info(f"Starting Anti-Sliv backend (env: {settings.app_env})")
    app.state.proxy_ready = False
    app.state.proxy_mode = "none"
    app.state.proxy_monitor_task = None

    # Init database
    await init_db()

    # Proxy bootstrap
    try:
        from app.proxy import ensure_proxy_active, start_proxy_background, stop_proxy

        proxy_related_env = any([
            (settings.proxy_subscription_vless or "").strip(),
            (settings.proxy_subscription_ss or "").strip(),
            (os.getenv("HTTP_PROXY") or "").strip(),
            (os.getenv("HTTPS_PROXY") or "").strip(),
            (os.getenv("ALL_PROXY") or "").strip(),
        ])
        auto_start = (os.getenv("PROXY_AUTO_START") or "1").strip().lower() not in {"0", "false", "no", "off"}

        if proxy_related_env and auto_start:
            proxy_ok = await ensure_proxy_active()
            app.state.proxy_ready = proxy_ok
            app.state.proxy_mode = "proxy" if proxy_ok and any((os.getenv(name) or "").strip() for name in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY")) else "direct"
            if proxy_ok:
                logger.info(f"Proxy route ready for Gemini (mode: {app.state.proxy_mode})")
                app.state.proxy_monitor_task = asyncio.create_task(start_proxy_background())
            else:
                logger.warning("Proxy route could not be established — Gemini may be unavailable in restricted regions")
        else:
            app.state.proxy_mode = "direct"
            logger.info("Proxy auto-start skipped — using direct Gemini route if available")
    except Exception as e:
        logger.warning(f"Proxy manager init skipped: {e}")

    # Log key pool info
    if settings.gemini_api_keys:
        key_count = len([k for k in settings.gemini_api_keys.split(",") if k.strip()])
        logger.info(f"Gemini key pool: {key_count} keys configured")
    elif settings.gemini_api_key:
        logger.info("Gemini: single key configured")
    else:
        logger.warning("No Gemini API keys configured — AI checking will fail!")

    # Initialize key manager
    try:
        from app.services.key_manager import get_key_manager
        km = get_key_manager()
        logger.info(f"Key manager initialized: {km.available_count()} keys available")
    except Exception as e:
        logger.warning(f"Key manager init failed: {e}")

    # Test Redis (optional)
    try:
        from app.db.redis import redis_client
        await redis_client.ping()
        logger.info("Redis connected — caching enabled")
    except Exception as e:
        logger.warning(f"Redis not available: {e} — running without cache")

    yield

    monitor_task = getattr(app.state, "proxy_monitor_task", None)
    if monitor_task:
        monitor_task.cancel()
        try:
            await monitor_task
        except asyncio.CancelledError:
            pass

    try:
        from app.proxy import stop_proxy
        stop_proxy()
    except Exception:
        pass

    await close_db()
    logger.info("Shutting down Anti-Sliv backend")


app = FastAPI(
    title="Anti-Sliv API",
    description="AI-powered essay checking for Russian EGE exam",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
from app.config import get_settings
settings = get_settings()
origins_raw = settings.cors_origins.strip()
if origins_raw == "*":
    # Production: allow all origins (frontend is served from same domain on Render)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )
else:
    origins = [o.strip() for o in origins_raw.split(",") if o.strip()]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

# Routes
from app.api.v1 import essay, user, analytics, chat, trainer, exam, auth, argument_bank, topics
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(essay.router, prefix="/api/v1/essay", tags=["Essay"])
app.include_router(user.router, prefix="/api/v1/user", tags=["User"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])
app.include_router(chat.router, prefix="/api/v1/chat", tags=["Chat"])
app.include_router(trainer.router, prefix="/api/v1/trainer", tags=["Trainer"])
app.include_router(exam.router, prefix="/api/v1/exam", tags=["Exam"])
app.include_router(argument_bank.router, prefix="/api/v1/arguments", tags=["Arguments"])
app.include_router(topics.router, prefix="/api/v1/topics", tags=["Topics"])


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Catch any unhandled exception and return a safe JSON response — never 500 HTML."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    from fastapi.responses import JSONResponse
    return JSONResponse(
        status_code=500,
        content={"detail": "Внутренняя ошибка сервера. Попробуйте позже."},
    )


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "version": "1.0.0",
        "env": settings.app_env,
        "proxy_mode": getattr(app.state, "proxy_mode", "unknown"),
        "proxy_ready": getattr(app.state, "proxy_ready", False),
        "has_proxy_env": any((os.getenv(name) or "").strip() for name in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY")),
    }
