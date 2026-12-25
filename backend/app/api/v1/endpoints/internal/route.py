from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db_eaurel, verify_internal_api_key
from app.api.v1.endpoints.agenda_st.schema import AgendaStResponse
from app.api.v1.endpoints.pkpt.schema import PkptResponse
from app.global_schemas.response import ApiListResponse, ApiResponse
from app.models.eaurel.operational import AgendaSuratTugas, PkptKegiatan

router = APIRouter(
    prefix="/internal",
    tags=["Internal Service-to-Service (Read-Only)"],
    dependencies=[Depends(verify_internal_api_key)],
)


@router.get("/pkpt", response_model=ApiListResponse[PkptResponse])
async def internal_list_pkpt(
    tahun: int = Query(default=2026),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[PkptResponse]:
    """Read-only PKPT feed consumed by SIPATUH."""
    total = int(
        (
            await db.execute(
                select(func.count()).select_from(PkptKegiatan).where(PkptKegiatan.tahun == tahun)
            )
        ).scalar_one()
        or 0
    )
    rows = list(
        (
            await db.execute(
                select(PkptKegiatan)
                .where(PkptKegiatan.tahun == tahun)
                .order_by(PkptKegiatan.created_at.desc())
            )
        )
        .scalars()
        .all()
    )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="OK (Internal Read-Only PKPT)",
        total=total,
        data=[PkptResponse.model_validate(item) for item in rows],
    )


@router.get("/surat-tugas", response_model=ApiListResponse[AgendaStResponse])
async def internal_list_surat_tugas(
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[AgendaStResponse]:
    """Read-only Surat Tugas feed consumed by SIPATUH."""
    total = int(
        (await db.execute(select(func.count()).select_from(AgendaSuratTugas))).scalar_one() or 0
    )
    rows = list(
        (await db.execute(select(AgendaSuratTugas).order_by(AgendaSuratTugas.tanggal_st.desc())))
        .scalars()
        .all()
    )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="OK (Internal Read-Only Surat Tugas)",
        total=total,
        data=[AgendaStResponse.from_orm_item(r) for r in rows],
    )


@router.get("/summary", response_model=ApiResponse[dict])
async def internal_summary(
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[dict]:
    """Read-only summary statistics for cross-service dashboards."""
    total_pkpt = int(
        (await db.execute(select(func.count()).select_from(PkptKegiatan))).scalar_one() or 0
    )
    total_st = int(
        (await db.execute(select(func.count()).select_from(AgendaSuratTugas))).scalar_one() or 0
    )
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="OK (Internal Summary)",
        data={"total_pkpt": total_pkpt, "total_surat_tugas": total_st},
    )
