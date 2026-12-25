"""Agregasi LHP, temuan, dan TLHP dari SIPATUH (read-only).

Memakai GET /reports/summary dan GET /irban milik SIPATUH. Keduanya dilindungi JWT,
jadi e-Aurel memerlukan SIPATUH_SERVICE_TOKEN: token akses ber-role BUPATI (read-only)
yang diterbitkan oleh pengelola SIPATUH.
"""

import re

from pydantic import BaseModel, ValidationError

from app.core.config import settings
from app.services.integrations.http_client import IntegrationError, get_json

LAYANAN = "SIPATUH"


class SipatuhMetrics(BaseModel):
    total_lhp: int
    lhp_open: int
    lhp_closed: int
    total_temuan: int
    total_rekomendasi: int
    rekomendasi_selesai: int
    rekomendasi_belum_selesai: int
    persentase_selesai: float
    total_nilai_temuan: float
    total_nilai_rekomendasi: float
    total_nilai_setor: float
    sisa_nilai_rekomendasi: float


class SipatuhStatusItem(BaseModel):
    nama: str
    kategori: str
    count: int


class SipatuhOpdItem(BaseModel):
    nama_opd: str
    irban_nama: str
    total_lhp: int
    total_temuan: int
    total_rekomendasi: int
    selesai: int
    belum_selesai: int
    persen_selesai: float
    sisa_rekomendasi: float


class SipatuhSummary(BaseModel):
    tahun: int
    metrics: SipatuhMetrics
    status_breakdown: list[SipatuhStatusItem]
    opd_breakdown: list[SipatuhOpdItem]


async def _get(path: str, params: dict[str, str] | None = None) -> object:
    return await get_json(
        LAYANAN,
        settings.sipatuh_api_url,
        path,
        params=params,
        bearer_token=settings.sipatuh_service_token,
    )


async def _resolve_irban_id(irban_id: str) -> str:
    """Petakan 'irban-1' milik e-Aurel ke UUID Irban SIPATUH lewat kode 'IRBAN_1'.

    Bila gagal dipetakan, galat dilempar. Jangan pernah jatuh ke data lintas Irban.
    """
    match = re.fullmatch(r"irban[-_ ]?(\d+)", irban_id.strip(), re.IGNORECASE)
    kode = f"IRBAN_{int(match.group(1))}" if match else irban_id.strip().upper()
    daftar = await _get("/irban")
    if isinstance(daftar, list):
        for item in daftar:
            if isinstance(item, dict) and item.get("kode") == kode and item.get("id"):
                return str(item["id"])
    raise IntegrationError(
        "respons_tidak_valid", f"Wilayah '{irban_id}' tidak ditemukan di {LAYANAN}."
    )


async def fetch_summary(*, tahun: int, irban_id: str | None = None) -> SipatuhSummary:
    if not settings.sipatuh_service_token:
        raise IntegrationError("belum_dikonfigurasi", "Token layanan SIPATUH belum diisi.")
    params = {"tahun": str(tahun)}
    if irban_id:
        params["irban_id"] = await _resolve_irban_id(irban_id)
    try:
        return SipatuhSummary.model_validate(await _get("/reports/summary", params))
    except ValidationError as exc:
        raise IntegrationError(
            "respons_tidak_valid", f"Struktur data {LAYANAN} tidak sesuai."
        ) from exc
