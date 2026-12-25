from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import settings


def _build_engine(url: str, *, pool_pre_ping: bool = True) -> AsyncEngine:
    kwargs: dict = {"echo": False, "pool_pre_ping": pool_pre_ping}
    if not url.startswith("sqlite"):
        kwargs["pool_size"] = 10
        kwargs["max_overflow"] = 20
        kwargs["pool_recycle"] = 1800
    return create_async_engine(url, **kwargs)


eaurel_engine: AsyncEngine = _build_engine(settings.eaurel_database_url)
EaurelSessionLocal = async_sessionmaker(
    bind=eaurel_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)
