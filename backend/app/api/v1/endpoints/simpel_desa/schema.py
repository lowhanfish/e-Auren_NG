from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

from app.global_schemas.response import BaseDTO

Kecamatan = Literal[
    "Andoolo",
    "Andoolo Barat",
    "Angata",
    "Baito",
    "Basala",
    "Benua",
    "Buke",
    "Kolono",
    "Kolono Timur",
    "Konda",
    "Laeya",
    "Lainea",
    "Lalembuu",
    "Landono",
    "Laonti",
    "Moramo",
    "Moramo Utara",
    "Mowila",
    "Palangga",
    "Palangga Selatan",
    "Ranomeeto",
    "Ranomeeto Barat",
    "Sabulakoa",
    "Tinanggea",
    "Wolasi",
]
StatusPengawasan = Literal["Belum Dijadwalkan", "Dijadwalkan", "Berjalan", "Selesai"]
Rupiah = Annotated[Decimal, Field(ge=0, lt=Decimal("1e14"))]


class DesaInput(BaseModel):
    tahun: int = Field(..., ge=2020, le=2035)
    kecamatan: Kecamatan
    desa: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
    pagu_dana_desa: Rupiah = Decimal("0")
    pagu_add: Rupiah = Decimal("0")
    realisasi: Rupiah = Decimal("0")
    spj_terlambat: bool = False
    temuan_berulang: bool = False
    tindak_lanjut_tertunggak: bool = False
    ada_pengaduan: bool = False
    aparatur_baru: bool = False
    irban_id: str | None = Field(default=None, pattern=r"^irban-[1-5]$")
    status_pengawasan: StatusPengawasan = "Belum Dijadwalkan"
    catatan: str | None = Field(default=None, max_length=2000)


class DesaResponse(BaseDTO):
    id: str
    tahun: int
    kecamatan: str
    desa: str
    pagu_dana_desa: float
    pagu_add: float
    realisasi: float
    spj_terlambat: bool
    temuan_berulang: bool
    tindak_lanjut_tertunggak: bool
    ada_pengaduan: bool
    aparatur_baru: bool
    irban_id: str | None
    status_pengawasan: str
    catatan: str | None
    skor_risiko: int
    risiko: str
