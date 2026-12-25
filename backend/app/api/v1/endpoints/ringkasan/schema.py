from datetime import datetime
from typing import Literal

from pydantic import BaseModel

from app.services.integrations.besti_client import BestiStats
from app.services.integrations.http_client import StatusSumber
from app.services.integrations.sipatuh_client import SipatuhSummary


class SumberSipatuh(BaseModel):
    status: StatusSumber
    pesan: str
    data: SipatuhSummary | None = None


class SumberBesti(BaseModel):
    status: StatusSumber
    pesan: str
    data: BestiStats | None = None


class JumlahItem(BaseModel):
    label: str
    jumlah: int


class RingkasanPkpt(BaseModel):
    total: int
    anggaran: float
    hari_orang: int
    rata_realisasi: float
    per_jenis: list[JumlahItem]
    per_status: list[JumlahItem]


class PenyerapanSpj(BaseModel):
    periode: str
    pagu: float
    realisasi: float
    persen: float


class AktivitasItem(BaseModel):
    id: str
    judul: str
    sumber: Literal["e-Aurel", "Audit AI"]
    waktu: datetime
    status: str


class TriwulanItem(BaseModel):
    triwulan: int
    surat_tugas: int
    spj: int
    pagu: float
    realisasi: float


class DashboardSummary(BaseModel):
    tahun: int
    pkpt: RingkasanPkpt
    draft_ai: int
    penyerapan_spj: list[PenyerapanSpj]
    aktivitas: list[AktivitasItem]
    sipatuh: SumberSipatuh
    besti: SumberBesti


class LaporanBerkalaSummary(BaseModel):
    tahun: int
    pkpt: RingkasanPkpt
    triwulan: list[TriwulanItem]
    sipatuh: SumberSipatuh
    besti: SumberBesti


class AnalisisTemuanSummary(BaseModel):
    tahun: int
    sipatuh: SumberSipatuh
