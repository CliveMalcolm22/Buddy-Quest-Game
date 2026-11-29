from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "Buddy Quest"
    app_version: str = "0.1.0"
    environment: str = "development"
    database_url: str = "sqlite:///./buddy_quest.db"
    secret_key: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days        


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
