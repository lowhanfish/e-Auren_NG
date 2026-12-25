from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App metadata
    app_name: str = "e-Aurel API"
    app_version: str = "0.1.0"
    environment: Literal["development", "staging", "production"] = "development"
    debug: bool = True
    api_v1_prefix: str = "/api/v1"
    allowed_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # Multi-database URLs
    eaurel_database_url: str = "sqlite+aiosqlite:///./eaurel_dev.db"
    egov_database_url: str = ""
    simpeg_database_url: str = ""

    # Auth & Demo mode (development only)
    allow_demo_auth: bool = True
    jwt_access_secret: str = "change-me-access-secret-min-32-chars-dev-only"
    jwt_refresh_secret: str = "change-me-refresh-secret-min-32-chars-dev-only"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7
    cookie_domain: str = ""
    cookie_secure: bool = False
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"

    # Internal service-to-service integration
    internal_api_key: str = "change-me-internal-service-key"
    sipatuh_api_url: str = ""
    besti_api_url: str = ""
    sipatuh_service_token: str = ""
    integration_timeout_seconds: float = 5.0

    # Gemini AI Hybrid Audit
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"

    # Uploads
    upload_dir: str = "./uploads"

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
