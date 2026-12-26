import json
from datetime import date

from pydantic import BaseModel, Field

from app.global_schemas.response import BaseDTO


class AgendaStCreate(BaseModel):
    nomor_st: str = Field(..., min_length=3, max_length=100)
    pkpt_id: str | None = None
    judul_penugasan: str = Field(..., min_length=3, max_length=255)
    objek_pemeriksaan: str = Field(..., min_length=2, max_length=255)
    irban_id: str | None = Field(default=None, pattern=r"^irban-[1-5]$")
    tanggal_st: date
    tanggal_mulai: date
    tanggal_selesai: date
    ketua_tim: str = Field(..., min_length=2, max_length=150)
    susunan_tim: list[str] = Field(default_factory=list)
    status: str = Field(default="Diterbitkan", max_length=30)


class AgendaStUpdate(BaseModel):
    pkpt_id: str | None = None
    judul_penugasan: str | None = Field(default=None, min_length=3, max_length=255)
    objek_pemeriksaan: str | None = Field(default=None, min_length=2, max_length=255)
    irban_id: str | None = Field(default=None, pattern=r"^irban-[1-5]$")
    tanggal_mulai: date | None = None
    tanggal_selesai: date | None = None
    ketua_tim: str | None = Field(default=None, min_length=2, max_length=150)
    susunan_tim: list[str] | None = None
    status: str | None = Field(default=None, max_length=30)


class AgendaStResponse(BaseDTO):
    id: str
    nomor_st: str
    pkpt_id: str | None = None
    judul_penugasan: str
    objek_pemeriksaan: str
    irban_id: str | None = None
    tanggal_st: date
    tanggal_mulai: date
    tanggal_selesai: date
    ketua_tim: str
    susunan_tim: list[str] = Field(default_factory=list)
    status: str

    @classmethod
    def from_orm_item(cls, item: object) -> "AgendaStResponse":
        raw_tim = getattr(item, "susunan_tim_json", None) or "[]"
        try:
            susunan = json.loads(raw_tim)
            if not isinstance(susunan, list):
                susunan = []
        except json.JSONDecodeError:
            susunan = []
        return cls(
            id=item.id,
            nomor_st=item.nomor_st,
            pkpt_id=item.pkpt_id,
            judul_penugasan=item.judul_penugasan,
            objek_pemeriksaan=item.objek_pemeriksaan,
            irban_id=item.irban_id,
            tanggal_st=item.tanggal_st,
            tanggal_mulai=item.tanggal_mulai,
            tanggal_selesai=item.tanggal_selesai,
            ketua_tim=item.ketua_tim,
            susunan_tim=susunan,
            status=item.status,
        )
