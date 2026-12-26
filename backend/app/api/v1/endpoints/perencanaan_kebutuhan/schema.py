from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

from app.global_schemas.response import BaseDTO

Kategori = Literal[
    "Personel",
    "Pelatihan",
    "Perjalanan Dinas",
    "Sarana dan Prasarana",
    "Jasa dan Tenaga Ahli",
    "Lainnya",
]
Prioritas = Literal["Tinggi", "Sedang", "Rendah"]
StatusKebutuhan = Literal["Diusulkan", "Disetujui", "Ditolak", "Terpenuhi"]


def _teks(minimal: int, maksimal: int) -> StringConstraints:
    return StringConstraints(strip_whitespace=True, min_length=minimal, max_length=maksimal)


class KebutuhanInput(BaseModel):
    tahun: int = Field(..., ge=2020, le=2035)
    kategori: Kategori
    uraian: Annotated[str, _teks(3, 255)]
    pkpt_id: str | None = Field(default=None, max_length=36)
    jumlah: int = Field(..., ge=1, le=100_000)
    satuan: Annotated[str, _teks(1, 30)]
    harga_satuan: Annotated[Decimal, Field(ge=0, lt=Decimal("1e12"))] = Decimal("0")
    prioritas: Prioritas = "Sedang"
    status: StatusKebutuhan = "Diusulkan"
    irban_id: str | None = Field(default=None, pattern=r"^irban-[1-5]$")
    catatan: str | None = Field(default=None, max_length=2000)


class KebutuhanResponse(BaseDTO):
    id: str
    tahun: int
    kategori: str
    uraian: str
    pkpt_id: str | None
    jumlah: int
    satuan: str
    harga_satuan: float
    total: float
    prioritas: str
    status: str
    irban_id: str | None
    catatan: str | None
