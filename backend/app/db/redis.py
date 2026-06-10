"""
Redis client for Anti-Sliv backend.
"""

import redis.asyncio as redis
from loguru import logger
from app.config import get_settings


settings = get_settings()

redis_client = redis.from_url(
    settings.redis_url,
    decode_responses=True,
    max_connections=20,
    retry_on_timeout=True,
)

async def init_redis():
    try:
        await redis_client.ping()
        logger.info("Redis connection established")
    except Exception as e:
        logger.warning(f"Redis connection failed: {e}")
        logger.info("Running without Redis cache — performance will be reduced")
