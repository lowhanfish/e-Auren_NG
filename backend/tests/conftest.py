from collections.abc import AsyncIterator

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

import app.models.eaurel  # noqa: F401
from app.api.deps import get_db_eaurel, get_db_egov, get_db_simpeg
from app.core import rate_limit
from app.core.config import settings
from app.db.base import EaurelBase
from main import create_application

TEST_DB_URL = "sqlite+aiosqlite:///:memory:"


@pytest.fixture(autouse=True)
def _tanpa_env_lokal(monkeypatch: pytest.MonkeyPatch) -> None:
    """Login bersama mati kecuali diuji, apa pun isi .env di komputer pengembang."""
    monkeypatch.setattr(settings, "sso_secret", "")
    rate_limit.kosongkan()


@pytest.fixture
async def db_session() -> AsyncIterator[AsyncSession]:
    engine = create_async_engine(TEST_DB_URL, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(EaurelBase.metadata.create_all)

    session_factory = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)
    async with session_factory() as session:
        yield session

    await engine.dispose()


@pytest.fixture
async def client(db_session: AsyncSession) -> AsyncIterator[AsyncClient]:
    app = create_application()

    async def override_eaurel() -> AsyncIterator[AsyncSession]:
        yield db_session

    async def override_none() -> AsyncIterator[None]:
        yield None

    app.dependency_overrides[get_db_eaurel] = override_eaurel
    app.dependency_overrides[get_db_egov] = override_none
    app.dependency_overrides[get_db_simpeg] = override_none

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
