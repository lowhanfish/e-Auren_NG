"""Agregasi LHP, temuan, dan TLHP dari SIPATUH (read-only).

Memakai GET /reports/summary, /lhp, /surat-peringatan, dan /irban milik SIPATUH.
Semuanya dilindungi JWT, jadi e-Aurel memerlukan SIPATUH_SERVICE_TOKEN: token akses
ber-role BUPATI (read-only) yang diterbitkan oleh pengelola SIPATUH.
"""

import re
from datetime import datetime

from pydantic import BaseModel, Field, TypeAdapter, ValidationError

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


async def _params(tahun: int, irban_id: str | None) -> dict[str, str]:
    if not settings.sipatuh_service_token:
        raise IntegrationError("belum_dikonfigurasi", "Token layanan SIPATUH belum diisi.")
    params = {"tahun": str(tahun)}
    if irban_id:
        params["irban_id"] = await _resolve_irban_id(irban_id)
    return params


async def fetch_summary(*, tahun: int, irban_id: str | None = None) -> SipatuhSummary:
    params = await _params(tahun, irban_id)
    try:
        return SipatuhSummary.model_validate(await _get("/reports/summary", params))
    except ValidationError as exc:
        raise IntegrationError(
            "respons_tidak_valid", f"Struktur data {LAYANAN} tidak sesuai."
        ) from exc


class _Nama(BaseModel):
    nama: str


class _JumlahLhp(BaseModel):
    temuans: int
    surat_peringatans: int


class _LhpMentah(BaseModel):
    id: str
    nomor_lhp: str
    tanggal_lhp: datetime
    tanggal_diterima_lhp: datetime
    unit_kerja_nama: str
    is_closed: bool
    irban: _Nama
    jenis_pemeriksaan: _Nama
    jumlah: _JumlahLhp = Field(validation_alias="_count")


class SipatuhLhp(BaseModel):
    id: str
    nomor_lhp: str
    tanggal_lhp: datetime
    tanggal_diterima: datetime
    nama_opd: str
    irban_nama: str
    jenis: str
    jumlah_temuan: int
    jumlah_surat_peringatan: int
    selesai: bool


class SipatuhDaftarLhp(BaseModel):
    total: int
    items: list[SipatuhLhp]


class _NomorLhp(BaseModel):
    nomor_lhp: str


class _SuratMentah(BaseModel):
    id: str
    nomor_surat: str
    level: str
    tanggal_surat: datetime
    unit_kerja_nama: str
    signed_at: datetime | None
    lhp: _NomorLhp


class SipatuhSuratPeringatan(BaseModel):
    id: str
    nomor_surat: str
    tingkat: str
    tanggal_surat: datetime
    nama_opd: str
    nomor_lhp: str
    ditandatangani_pada: datetime | None


async def fetch_lhp(
    *, tahun: int, irban_id: str | None = None, page: int = 1, limit: int = 20, search: str = ""
) -> SipatuhDaftarLhp:
    params = await _params(tahun, irban_id) | {"page": str(page), "limit": str(limit)}
    if search:
        params["search"] = search
    body = await _get("/lhp", params)
    try:
        if not isinstance(body, dict):
            raise TypeError
        rows = TypeAdapter(list[_LhpMentah]).validate_python(body["data"])
        total = int(body["meta"]["total"])
    except (ValidationError, KeyError, TypeError, ValueError) as exc:
        raise IntegrationError(
            "respons_tidak_valid", f"Struktur data {LAYANAN} tidak sesuai."
        ) from exc
    return SipatuhDaftarLhp(
        total=total,
        items=[
            SipatuhLhp(
                id=r.id,
                nomor_lhp=r.nomor_lhp,
                tanggal_lhp=r.tanggal_lhp,
                tanggal_diterima=r.tanggal_diterima_lhp,
                nama_opd=r.unit_kerja_nama,
                irban_nama=r.irban.nama,
                jenis=r.jenis_pemeriksaan.nama,
                jumlah_temuan=r.jumlah.temuans,
                jumlah_surat_peringatan=r.jumlah.surat_peringatans,
                selesai=r.is_closed,
            )
            for r in rows
        ],
    )


async def fetch_surat_peringatan(
    *, tahun: int, irban_id: str | None = None
) -> list[SipatuhSuratPeringatan]:
    params = await _params(tahun, irban_id)
    try:
        rows = TypeAdapter(list[_SuratMentah]).validate_python(
            await _get("/surat-peringatan", params)
        )
    except ValidationError as exc:
        raise IntegrationError(
            "respons_tidak_valid", f"Struktur data {LAYANAN} tidak sesuai."
        ) from exc
    return [
        SipatuhSuratPeringatan(
            id=r.id,
            nomor_surat=r.nomor_surat,
            tingkat=r.level,
            tanggal_surat=r.tanggal_surat,
            nama_opd=r.unit_kerja_nama,
            nomor_lhp=r.lhp.nomor_lhp,
            ditandatangani_pada=r.signed_at,
        )
        for r in rows
    ]
