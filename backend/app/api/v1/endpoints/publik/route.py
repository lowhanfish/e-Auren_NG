"""Layanan tanpa login untuk halaman depan portal."""

from fastapi import APIRouter, Path, status
from pydantic import BaseModel

from app.global_schemas.response import ApiResponse
from app.services.integrations.besti_client import (
    BestiStats,
    BestiSurat,
    fetch_stats,
    verify_surat,
)
from app.services.integrations.http_client import IntegrationError, StatusSumber

router = APIRouter(prefix="/publik", tags=["Layanan Publik"])


class LayananSkbt(BaseModel):
    status: StatusSumber
    data: BestiStats | None = None


class HasilVerifikasi(BaseModel):
    status: StatusSumber
    pesan: str
    data: BestiSurat | None = None


@router.get("/skbt/statistik", response_model=ApiResponse[LayananSkbt])
async def statistik_skbt() -> ApiResponse[LayananSkbt]:
    try:
        hasil = LayananSkbt(status="terhubung", data=await fetch_stats())
    except IntegrationError as exc:
        hasil = LayananSkbt(status=exc.status)
    return ApiResponse(statusCode=status.HTTP_200_OK, message="Statistik layanan SKBT.", data=hasil)


@router.get("/skbt/verifikasi/{kode}", response_model=ApiResponse[HasilVerifikasi])
async def verifikasi_skbt(
    # Pola ketat karena kode menjadi bagian alamat yang dipanggil ke Besti-Konsel
    kode: str = Path(min_length=4, max_length=64, pattern=r"^[A-Za-z0-9-]+$"),
) -> ApiResponse[HasilVerifikasi]:
    try:
        hasil = HasilVerifikasi(
            status="terhubung", pesan="Surat terdaftar.", data=await verify_surat(kode)
        )
    except IntegrationError as exc:
        hasil = HasilVerifikasi(status=exc.status, pesan=exc.message)
    return ApiResponse(statusCode=status.HTTP_200_OK, message="Hasil verifikasi.", data=hasil)
