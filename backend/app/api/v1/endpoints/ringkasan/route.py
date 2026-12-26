from datetime import date

from fastapi import APIRouter, Depends, Path, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, require_roles
from app.api.v1.endpoints.ringkasan.schema import (
    AnalisisTemuanSummary,
    DashboardSummary,
    LaporanBerkalaSummary,
    StatusLaporanInput,
    TriwulanItem,
)
from app.api.v1.endpoints.ringkasan.service import (
    get_analisis_temuan,
    get_dashboard,
    get_laporan_berkala,
    ubah_status_laporan,
)
from app.core.csrf import verify_csrf
from app.global_schemas.response import ApiResponse

router = APIRouter(tags=["Ringkasan Lintas Aplikasi (Read-Only)"])

_pembaca = require_roles("superadmin", "admin_irban", "auditor", "bupati")


def tahun_aktif(tahun: int | None = Query(default=None, ge=2020, le=2035)) -> int:
    return tahun or date.today().year


def cakupan_irban(user: AuthenticatedUser = Depends(_pembaca)) -> str | None:
    """Admin Irban dan auditor hanya melihat wilayahnya, sama seperti daftar PKPT dan ST."""
    return user.irban_id if user.role in {"admin_irban", "auditor"} else None


@router.get("/dashboard/summary", response_model=ApiResponse[DashboardSummary])
async def dashboard_summary(
    tahun: int = Depends(tahun_aktif),
    irban_id: str | None = Depends(cakupan_irban),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[DashboardSummary]:
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Ringkasan dasbor berhasil dimuat.",
        data=await get_dashboard(db, tahun=tahun, irban_id=irban_id),
    )


@router.get("/laporan-berkala/summary", response_model=ApiResponse[LaporanBerkalaSummary])
async def laporan_berkala_summary(
    tahun: int = Depends(tahun_aktif),
    irban_id: str | None = Depends(cakupan_irban),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[LaporanBerkalaSummary]:
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Ringkasan laporan berkala berhasil dimuat.",
        data=await get_laporan_berkala(db, tahun=tahun, irban_id=irban_id),
    )


@router.put(
    "/laporan-berkala/{tahun}/{triwulan}/status",
    response_model=ApiResponse[TriwulanItem],
    dependencies=[Depends(verify_csrf)],
)
async def ubah_status(
    payload: StatusLaporanInput,
    tahun: int = Path(ge=2020, le=2035),
    triwulan: int = Path(ge=1, le=4),
    user: AuthenticatedUser = Depends(require_roles("superadmin")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[TriwulanItem]:
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message=f"Laporan Triwulan {triwulan} berstatus {payload.status}.",
        data=await ubah_status_laporan(
            db, tahun=tahun, triwulan=triwulan, status=payload.status, user=user
        ),
    )


@router.get("/analisis-temuan/summary", response_model=ApiResponse[AnalisisTemuanSummary])
async def analisis_temuan_summary(
    tahun: int = Depends(tahun_aktif),
    irban_id: str | None = Depends(cakupan_irban),
) -> ApiResponse[AnalisisTemuanSummary]:
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Ringkasan analisis temuan berhasil dimuat.",
        data=await get_analisis_temuan(tahun=tahun, irban_id=irban_id),
    )
