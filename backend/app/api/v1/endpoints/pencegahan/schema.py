from datetime import date
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints, model_validator

from app.global_schemas.response import BaseDTO

Program = Literal[
    "MCSP",
    "SPI",
    "UPG",
    "SAKIP",
    "SPIP",
    "Manajemen Risiko",
    "Konsultasi OPD",
    "Logbook UKPBJ",
]
StatusKegiatan = Literal["Direncanakan", "Berjalan", "Terkendala", "Selesai"]
_Teks = StringConstraints(strip_whitespace=True, min_length=2)


class PencegahanInput(BaseModel):
    tahun: int = Field(..., ge=2020, le=2035)
    program: Program
    kegiatan: Annotated[str, _Teks, Field(max_length=255)]
    opd_nama: str | None = Field(default=None, max_length=200)
    penanggung_jawab: Annotated[str, _Teks, Field(max_length=150)]
    tenggat: date | None = None
    status: StatusKegiatan = "Direncanakan"
    capaian: int = Field(default=0, ge=0, le=100)
    hasil: str | None = Field(default=None, max_length=60)
    # Hanya http(s), karena alamat ini tampil sebagai tautan yang bisa diklik
    tautan_bukti: str | None = Field(default=None, max_length=500, pattern=r"^https?://\S+$")
    catatan: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def _selesai_berarti_penuh(self) -> "PencegahanInput":
        if self.status == "Selesai":
            self.capaian = 100
        return self


class PencegahanResponse(BaseDTO):
    id: str
    tahun: int
    program: str
    kegiatan: str
    opd_nama: str | None
    penanggung_jawab: str
    tenggat: date | None
    status: str
    capaian: int
    hasil: str | None
    tautan_bukti: str | None
    catatan: str | None
