"""Daftar milik SIPATUH yang ditampilkan di portal (read-only)."""

from fastapi import APIRouter, Depends, Query, status
from pydantic import BaseModel

from app.api.v1.endpoints.ringkasan.route import cakupan_irban, tahun_aktif
from app.global_schemas.response import ApiResponse
from app.services.integrations.http_client import IntegrationError, StatusSumber
from app.services.integrations.sipatuh_client import (
    SipatuhDaftarLhp,
    SipatuhSuratPeringatan,
    fetch_lhp,
    fetch_surat_peringatan,
)

router = APIRouter(prefix="/sipatuh", tags=["SIPATUH (Read-Only)"])


class SumberLhp(BaseModel):
    status: StatusSumber
    pesan: str
    data: SipatuhDaftarLhp | None = None


class SumberSuratPeringatan(BaseModel):
    status: StatusSumber
    pesan: str
    data: list[SipatuhSuratPeringatan] | None = None


@router.get("/lhp", response_model=ApiResponse[SumberLhp])
async def daftar_lhp(
    tahun: int = Depends(tahun_aktif),
    irban_id: str | None = Depends(cakupan_irban),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    search: str = Query(default="", max_length=100),
) -> ApiResponse[SumberLhp]:
    try:
        data = await fetch_lhp(
            tahun=tahun, irban_id=irban_id, page=page, limit=limit, search=search.strip()
        )
        hasil = SumberLhp(status="terhubung", pesan="Data SIPATUH berhasil ditarik.", data=data)
    except IntegrationError as exc:
        hasil = SumberLhp(status=exc.status, pesan=exc.message)
    return ApiResponse(statusCode=status.HTTP_200_OK, message="Daftar LHP.", data=hasil)


@router.get("/surat-peringatan", response_model=ApiResponse[SumberSuratPeringatan])
async def daftar_surat_peringatan(
    tahun: int = Depends(tahun_aktif),
    irban_id: str | None = Depends(cakupan_irban),
) -> ApiResponse[SumberSuratPeringatan]:
    try:
        data = await fetch_surat_peringatan(tahun=tahun, irban_id=irban_id)
        hasil = SumberSuratPeringatan(
            status="terhubung", pesan="Data SIPATUH berhasil ditarik.", data=data
        )
    except IntegrationError as exc:
        hasil = SumberSuratPeringatan(status=exc.status, pesan=exc.message)
    return ApiResponse(
        statusCode=status.HTTP_200_OK, message="Daftar surat peringatan.", data=hasil
    )
