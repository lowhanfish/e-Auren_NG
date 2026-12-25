from datetime import UTC, datetime
from uuid import uuid4

from sqlalchemy import DateTime, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class EaurelBase(DeclarativeBase):
    """Primary writable declarative base (managed exclusively by Alembic)."""


class EgovBase(DeclarativeBase):
    """Read-only declarative base mapped to external EGOV MySQL schema."""


class SimpegBase(DeclarativeBase):
    """Read-only declarative base mapped to external SIMPEG MySQL schema."""


def generate_uuid() -> str:
    return str(uuid4())


def utc_now() -> datetime:
    return datetime.now(UTC)


class OperationalBaseMixin:
    """Standard UUID primary key + audit timestamps for e-Aurel operational tables."""

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )
    created_by: Mapped[str | None] = mapped_column(String(64), nullable=True)
    updated_by: Mapped[str | None] = mapped_column(String(64), nullable=True)
