from sqlalchemy import Boolean, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import EaurelBase, OperationalBaseMixin


class UserAccess(OperationalBaseMixin, EaurelBase):
    """Role & Irban scoping table inside eaurel DB.

    Identitas autentikasi tetap bersumber dari EGOV (egov_user_id) dan biodata dari SIMPEG.
    username dan nip di sini hanya label cadangan, tidak pernah dipakai untuk login.
    """

    __tablename__ = "user_access"

    egov_user_id: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    nip: Mapped[str | None] = mapped_column(String(30), index=True, nullable=True)
    username: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    nama_display: Mapped[str | None] = mapped_column(String(200), nullable=True)
    role: Mapped[str] = mapped_column(String(40), nullable=False, default="auditor")
    irban_id: Mapped[str | None] = mapped_column(String(30), index=True, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
