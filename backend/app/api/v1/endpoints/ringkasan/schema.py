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


class TrenPkpt(BaseModel):
    bulan: int
    persen: float


class AktivitasItem(BaseModel):
    id: str
    judul: str
    sumber: Literal["e-Aurel", "Audit AI"]
    waktu: datetime
    status: str


StatusLaporan = Literal["Draf", "Siap Kirim", "Disampaikan"]


class AngkaTriwulan(BaseModel):
    surat_tugas: int = 0
    spj: int = 0
    pagu: float = 0
    realisasi: float = 0


class TriwulanItem(AngkaTriwulan):
    triwulan: int
    status: StatusLaporan = "Draf"
    disampaikan_pada: datetime | None = None
    disampaikan_oleh: str | None = None
    berubah: bool = False


class StatusLaporanInput(BaseModel):
    status: StatusLaporan


class DashboardSummary(BaseModel):
    tahun: int
    pkpt: RingkasanPkpt
    tren_pkpt: list[TrenPkpt]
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
