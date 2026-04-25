import logging
from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings
from sqlalchemy.engine.url import make_url


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    database_url: str = Field(
        "postgresql+psycopg://postgres:@localhost:5432/hcp_crm",
        alias="DATABASE_URL",
    )
    groq_api_key: str = Field(..., alias="GROQ_API_KEY")
    groq_model: str = Field("gemma2-9b-it", alias="GROQ_MODEL")
    groq_fallback_model: str = Field("llama-3.3-70b-versatile", alias="GROQ_FALLBACK_MODEL")
    environment: str = Field("development", alias="ENVIRONMENT")
    cors_origins: str = Field("*", alias="CORS_ORIGINS")

    class Config:
        env_file = BASE_DIR / ".env"
        env_file_encoding = "utf-8"
        populate_by_name = True

    @field_validator("database_url", mode="before")
    @classmethod
    def normalize_database_url(cls, value: str | None) -> str | None:
        if value is None:
            return value
        if not isinstance(value, str):
            return value
        cleaned = value.strip()
        if cleaned.startswith("DATABASE_URL="):
            cleaned = cleaned.split("DATABASE_URL=", 1)[1]
        return cleaned


def redact_database_url(url: str) -> str:
    try:
        parsed = make_url(url)
        if parsed.password:
            parsed = parsed.set(password="***")
        return str(parsed)
    except Exception:
        logging.getLogger(__name__).debug("Failed to redact database URL")
        return "<invalid database url>"


settings = Settings()
