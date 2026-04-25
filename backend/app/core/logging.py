import logging

from app.core.config import redact_database_url, settings


def configure_logging() -> None:
    level = logging.DEBUG if settings.environment.lower() == "development" else logging.INFO
    logging.basicConfig(
        level=level,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )
    logging.getLogger(__name__).debug(
        "Loaded database URL: %s",
        redact_database_url(settings.database_url),
    )
