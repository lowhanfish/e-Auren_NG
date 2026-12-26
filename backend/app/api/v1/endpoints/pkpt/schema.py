from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field

from app.global_schemas.response import BaseDTO

JenisPengawasan = Literal[
    "Audit Kinerja",
    "Audit Ketaatan",
    "Reviu",
    "Probity Audit",
    "Audit Investigasi",
    "Monitoring",
    "Asistensi",
]
LevelRisiko = Literal["Tinggi", "Sedang", "Rendah"]
StatusPkpt = Literal["Berjalan", "Selesai", "Terlambat", "Terjadwal"]


class PkptBase(BaseModel):
    tahun: int = Field(default_factory=lambda: date.today().year, ge=2020, le=2035)
    kegiatan: str = Field(..., min_length=3, max_length=255)
    jenis: JenisPengawasan
    objek: str = Field(..., min_length=2, max_length=255)
    jadwal: str = Field(..., min_length=2, max_length=80)
    hari_orang: int = Field(default=0, ge=0, alias="hariOrang")
    anggaran: Decimal = Field(default=Decimal("0"), ge=0)
    pelaksana: str = Field(..., min_length=2, max_length=120)
    irban_id: str | None = Field(default=None, pattern=r"^irban-[1-5]$")
    risiko: LevelRisiko = "Sedang"
    realisasi: int = Field(default=0, ge=0, le=100)
    status: StatusPkpt = "Terjadwal"
    nomor_sk: str | None = Field(default=None, max_length=120)
    catatan: str | None = None

    model_config = {"populate_by_name": True}


class PkptCreate(PkptBase):
    pass


class PkptUpdate(BaseModel):
    tahun: int | None = Field(default=None, ge=2020, le=2035)
    kegiatan: str | None = Field(default=None, min_length=3, max_length=255)
    jenis: JenisPengawasan | None = None
    objek: str | None = Field(default=None, min_length=2, max_length=255)
    jadwal: str | None = Field(default=None, min_length=2, max_length=80)
    hari_orang: int | None = Field(default=None, ge=0, alias="hariOrang")
    anggaran: Decimal | None = Field(default=None, ge=0)
    pelaksana: str | None = Field(default=None, min_length=2, max_length=120)
    irban_id: str | None = Field(default=None, pattern=r"^irban-[1-5]$")
    risiko: LevelRisiko | None = None
    realisasi: int | None = Field(default=None, ge=0, le=100)
    status: StatusPkpt | None = None
    nomor_sk: str | None = Field(default=None, max_length=120)
    catatan: str | None = None

    model_config = {"populate_by_name": True}


class PkptResponse(BaseDTO):
    id: str
    tahun: int
    kegiatan: str
    jenis: str
    objek: str
    jadwal: str
    hari_orang: int = Field(serialization_alias="hariOrang")
    anggaran: float
    pelaksana: str
    irban_id: str | None = None
    risiko: str
    realisasi: int
    status: str
    nomor_sk: str | None = None
    catatan: str | None = None
