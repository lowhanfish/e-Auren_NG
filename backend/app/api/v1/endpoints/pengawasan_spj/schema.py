from decimal import Decimal

from pydantic import BaseModel, Field

from app.global_schemas.response import BaseDTO


class SpjCreate(BaseModel):
    periode_bulan: str = Field(
        ..., pattern=r"^\d{4}-(0[1-9]|1[0-2])$", description="Format YYYY-MM"
    )
    opd_nama: str = Field(..., min_length=2, max_length=200)
    nomor_spj: str = Field(..., min_length=3, max_length=100)
    nilai_pagu: Decimal = Field(default=Decimal("0"), ge=0)
    nilai_realisasi: Decimal = Field(default=Decimal("0"), ge=0)
    jumlah_kwitansi: int = Field(default=0, ge=0)
    kelengkapan_lampiran: str = Field(default="Lengkap", max_length=40)
    irban_id: str | None = Field(default=None, pattern=r"^irban-[1-5]$")
    status_verifikasi: str = Field(default="Menunggu Reviu", max_length=30)
    catatan_auditor: str | None = None


class SpjUpdate(BaseModel):
    nilai_pagu: Decimal | None = Field(default=None, ge=0)
    nilai_realisasi: Decimal | None = Field(default=None, ge=0)
    jumlah_kwitansi: int | None = Field(default=None, ge=0)
    kelengkapan_lampiran: str | None = Field(default=None, max_length=40)
    status_verifikasi: str | None = Field(default=None, max_length=30)
    catatan_auditor: str | None = None


class SpjResponse(BaseDTO):
    id: str
    periode_bulan: str
    opd_nama: str
    nomor_spj: str
    nilai_pagu: float
    nilai_realisasi: float
    jumlah_kwitansi: int
    kelengkapan_lampiran: str
    irban_id: str | None = None
    status_verifikasi: str
    catatan_auditor: str | None = None
