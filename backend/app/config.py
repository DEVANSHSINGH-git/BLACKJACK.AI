"""
BLACKJACK.AI — Application Configuration
Enterprise-grade settings with validation and security guardrails.
"""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables.
    Never hardcodes secrets. All sensitive values from .env only."""

    model_config = SettingsConfigDict(
        env_file=Path(__file__).parent.parent / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ─── Application ───
    environment: str = "development"
    app_name: str = "BLACKJACK.AI"
    debug: bool = False
    log_level: str = "INFO"

    # ─── Database ───
    database_url: str
    database_sync_url: str = ""

    # ─── Redis ───
    redis_url: str = "redis://localhost:6379/0"

    # ─── JWT ───
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 15
    jwt_refresh_token_expire_days: int = 7

    # ─── CORS ───
    cors_origins: List[str] = ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://127.0.0.1:3000", "http://127.0.0.1:3001", "http://127.0.0.1:3002"]

    # ─── Server ───
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000

    @field_validator("jwt_secret_key")
    @classmethod
    def validate_jwt_secret(cls, v: str) -> str:
        if len(v) < 32:
            raise ValueError("JWT_SECRET_KEY must be at least 32 characters")
        if v == "GENERATE_A_SECURE_256_BIT_KEY_HERE":
            raise ValueError("JWT_SECRET_KEY must be changed from default")
        return v

    @field_validator("database_url")
    @classmethod
    def validate_database_url(cls, v: str) -> str:
        if "YOUR_PASSWORD_HERE" in v:
            raise ValueError("DATABASE_URL contains placeholder password")
        return v

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def is_development(self) -> bool:
        return self.environment == "development"


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance. Call once at startup."""
    return Settings()
