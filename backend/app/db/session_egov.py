from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import settings

egov_engine: AsyncEngine | None = None
EgovSessionLocal: async_sessionmaker[AsyncSession] | None = None

if settings.egov_database_url and settings.egov_database_url.startswith(("mysql+", "sqlite+")):
    kwargs: dict = {"echo": False, "pool_pre_ping": True}
    if not settings.egov_database_url.startswith("sqlite"):
        kwargs["pool_size"] = 5
        kwargs["max_overflow"] = 5
        kwargs["pool_recycle"] = 1800
        # Database ini milik aplikasi lain: server menolak semua penulisan dari e-Aurel
        kwargs["connect_args"] = {"init_command": "SET SESSION TRANSACTION READ ONLY"}
    egov_engine = create_async_engine(settings.egov_database_url, **kwargs)
    EgovSessionLocal = async_sessionmaker(
        bind=egov_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )
