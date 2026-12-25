"""Statistik SKBT dari Besti-Konsel (read-only).

Memakai GET /publish/stats yang publik dan hanya berisi angka agregat, sehingga
tidak ada data pribadi pemohon yang ikut ditarik dan tidak perlu kredensial.
"""

from datetime import datetime

from pydantic import BaseModel, ValidationError

from app.core.config import settings
from app.services.integrations.http_client import IntegrationError, get_json

LAYANAN = "Besti-Konsel"


class BestiStats(BaseModel):
    surat_terbit: int
    entitas_terpantau: int
    temuan_tuntas: int
    total_permohonan: int
    rata_rata_sla_jam: float | None


async def fetch_stats() -> BestiStats:
    body = await get_json(LAYANAN, settings.besti_api_url, "/publish/stats")
    try:
        stats = BestiStats.model_validate(body.get("data") if isinstance(body, dict) else None)
    except ValidationError as exc:
        raise IntegrationError(
            "respons_tidak_valid", f"Struktur data {LAYANAN} tidak sesuai."
        ) from exc
    # Besti-Konsel mengirim nilai bawaan 24 jam saat belum ada surat; itu bukan hasil ukur
    if stats.surat_terbit == 0:
        stats.rata_rata_sla_jam = None
    return stats


class BestiPemohon(BaseModel):
    nama: str
    entitas: str


class BestiSurat(BaseModel):
    """Bagian hasil verifikasi yang ditampilkan. NIP dan keperluan sengaja tidak diteruskan."""

    nomor_surat: str
    tanggal_terbit: datetime
    kode_verifikasi: str
    penandatangan_nama: str
    penandatangan_jabatan: str
    pemohon: BestiPemohon


async def verify_surat(kode: str) -> BestiSurat:
    body = await get_json(LAYANAN, settings.besti_api_url, f"/publish/verifikasi/{kode}")
    try:
        return BestiSurat.model_validate(body.get("data") if isinstance(body, dict) else None)
    except ValidationError as exc:
        raise IntegrationError(
            "respons_tidak_valid", f"Struktur data {LAYANAN} tidak sesuai."
        ) from exc
