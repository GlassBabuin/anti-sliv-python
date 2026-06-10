"""
Anti-Sliv Configuration — SQLite + Gemini + JWT
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from .env file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",  # do not crash on new env vars added by launcher/proxy manager
    )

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

    # Proxy Manager subscriptions
    proxy_subscription_vless: str = ""
    proxy_subscription_ss: str = ""

    # Proxy runtime tuning
    proxy_force: bool = False
    proxy_max_nodes: int = 20
    proxy_parallel_probes: int = 4
    proxy_monitor_interval: int = 300
    proxy_local_socks_port: int = 10808
    proxy_activation_candidates: int = 3
    proxy_auto_start: bool = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()
