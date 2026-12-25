from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import EgovBase


class EgovUser(EgovBase):
    """Read-only mapping to verified egov.users table."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(35), primary_key=True)
    username: Mapped[str] = mapped_column(String(100), nullable=False)
    nama_nip: Mapped[str | None] = mapped_column(String(50), nullable=True)
    password: Mapped[str | None] = mapped_column(String(255), nullable=True)
    email: Mapped[str | None] = mapped_column(String(150), nullable=True)
    unit_kerja: Mapped[str | None] = mapped_column(String(100), nullable=True)
