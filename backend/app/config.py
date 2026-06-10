"""
Anti-Sliv Configuration — SQLite + Gemini + JWT
"""

from pydantic_settings import BaseSettings
from functools import lru_cache
from pathlib import Path


class Settings(BaseSettings):
    """Application settings loaded from .env file"""

    # App
    app_env: str = "development"
    app_secret_key: str = "antisliv-local-dev-secret-key-change-in-production"
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # Gemini API (key rotation)
    gemini_api_keys: str = ""
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"

    # Local SQLite Database
    database_url: str = ""

    # Redis (optional cache)
    redis_url: str = "redis://localhost:6379"

    # Proxy Manager
    proxy_subscription_vless: str = ""
    proxy_subscription_ss: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
