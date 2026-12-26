from datetime import datetime

from sqlalchemy import DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import EaurelBase, generate_uuid, utc_now


class RiwayatAktivitas(EaurelBase):
    """Siapa menambah, mengubah, atau menghapus data apa. Diisi oleh app/core/riwayat.py."""

    __tablename__ = "riwayat_aktivitas"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    waktu: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, index=True, nullable=False
    )
    username: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    nama: Mapped[str | None] = mapped_column(String(200), nullable=True)
    aksi: Mapped[str] = mapped_column(String(10), nullable=False)
    jenis: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    objek_id: Mapped[str] = mapped_column(String(36), nullable=False)
    objek_nama: Mapped[str] = mapped_column(String(255), nullable=False)
    perubahan_json: Mapped[str] = mapped_column(Text, nullable=False)
