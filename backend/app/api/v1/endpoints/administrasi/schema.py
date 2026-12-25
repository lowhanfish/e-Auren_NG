from typing import Literal, Self

from pydantic import BaseModel, Field, model_validator

from app.global_schemas.response import BaseDTO

Peran = Literal["superadmin", "admin_modul", "admin_irban", "auditor", "bupati"]
Irban = Literal["irban-1", "irban-2", "irban-3", "irban-4", "irban-5"]


class HakAkses(BaseModel):
    role: Peran
    irban_id: Irban | None = None

    @model_validator(mode="after")
    def _cek_wilayah(self) -> Self:
        # Tanpa wilayah, daftar tidak disaring sehingga pengguna melihat data semua Irban
        if self.role in {"admin_irban", "auditor"} and self.irban_id is None:
            raise ValueError("Wilayah Irban wajib dipilih untuk peran ini.")
        if self.role in {"superadmin", "admin_modul", "bupati"}:
            self.irban_id = None
        return self


class PenggunaCreate(HakAkses):
    egov_user_id: str = Field(..., min_length=1, max_length=64)


class PenggunaUpdate(HakAkses):
    is_active: bool


class PenggunaResponse(BaseDTO):
    id: str
    egov_user_id: str
    username: str
    nama_display: str | None = None
    nip: str | None = None
    role: str
    irban_id: str | None = None
    is_active: bool


class AkunEgov(BaseModel):
    egov_user_id: str
    username: str
    nip: str | None = None
    terdaftar: bool
