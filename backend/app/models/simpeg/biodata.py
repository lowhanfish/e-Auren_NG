from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import SimpegBase


class SimpegBiodata(SimpegBase):
    """Read-only mapping to verified simpeg.biodata table."""

    __tablename__ = "biodata"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    nip: Mapped[str] = mapped_column(String(30), nullable=False)
    nama: Mapped[str | None] = mapped_column(String(150), nullable=True)
    gelar_depan: Mapped[str | None] = mapped_column(String(50), nullable=True)
    gelar_belakang: Mapped[str | None] = mapped_column(String(50), nullable=True)
    email: Mapped[str | None] = mapped_column(String(150), nullable=True)
    unit_kerja: Mapped[str | None] = mapped_column(String(50), nullable=True)
    jabatan: Mapped[str | None] = mapped_column(String(50), nullable=True)
    gol: Mapped[str | None] = mapped_column(String(5), nullable=True)
    KEDUDUKAN_HUKUM_ID: Mapped[int | None] = mapped_column(Integer, nullable=True)


class SimpegUnitKerja(SimpegBase):
    __tablename__ = "unit_kerja"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    unit_kerja: Mapped[str | None] = mapped_column(String(200), nullable=True)
    unit_induk: Mapped[str | None] = mapped_column(String(200), nullable=True)
    instansi: Mapped[str | None] = mapped_column(String(50), nullable=True)


class SimpegInstansi(SimpegBase):
    __tablename__ = "instansi"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    instansi: Mapped[str | None] = mapped_column(String(200), nullable=True)


class SimpegJabatan(SimpegBase):
    __tablename__ = "jabatan"

    _id: Mapped[str] = mapped_column("_id", String(50), primary_key=True)
    jabatan: Mapped[str | None] = mapped_column(String(200), nullable=True)


class SimpegGolongan(SimpegBase):
    __tablename__ = "jns_golongan"

    # Dirujuk biodata.gol. Kolom "ID" di tabel ini adalah kode lain dengan angka yang tumpang tindih
    jns_golongan_id: Mapped[int] = mapped_column(Integer, primary_key=True)
    pangkat: Mapped[str | None] = mapped_column(String(50), nullable=True)
    gol: Mapped[str | None] = mapped_column(String(10), nullable=True)
    ruang: Mapped[str | None] = mapped_column(String(10), nullable=True)
