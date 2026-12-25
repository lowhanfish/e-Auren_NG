import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI

from app.core.config import settings
from app.core.logging import configure_logging
from app.db.base import EaurelBase
from app.db.session_eaurel import eaurel_engine
from app.db.session_egov import egov_engine
from app.db.session_simpeg import simpeg_engine

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    configure_logging(debug=settings.debug)
    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)

    # For SQLite local dev only: auto-create tables so dev server runs out-of-the-box.
    # For MySQL production/staging, schema is strictly managed via Alembic migrations.
    if settings.eaurel_database_url.startswith("sqlite"):
        import app.models.eaurel  # noqa: F401

        async with eaurel_engine.begin() as conn:
            await conn.run_sync(EaurelBase.metadata.create_all)
        logger.info("SQLite dev schema ensured for eaurel.")

    logger.info(
        "Starting %s v%s (%s)", settings.app_name, settings.app_version, settings.environment
    )
    try:
        yield
    finally:
        await eaurel_engine.dispose()
        if egov_engine is not None:
            await egov_engine.dispose()
        if simpeg_engine is not None:
            await simpeg_engine.dispose()
        logger.info("Database engines disposed cleanly.")
