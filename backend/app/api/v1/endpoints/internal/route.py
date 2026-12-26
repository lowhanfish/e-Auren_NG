from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db_eaurel, verify_internal_api_key
from app.api.v1.endpoints.agenda_st.schema import AgendaStResponse
from app.api.v1.endpoints.pkpt.schema import PkptResponse
from app.core.exceptions import NotFoundException
from app.global_schemas.response import ApiListResponse, ApiResponse, BaseDTO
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


class PkptRingkas(BaseDTO):
    id: str
    tahun: int
    kegiatan: str
    jenis: str
    nomor_sk: str | None


class SuratTugasInternal(AgendaStResponse):
    pkpt: PkptRingkas | None = None


def _surat_tugas(st: AgendaSuratTugas, pkpt: PkptKegiatan | None) -> SuratTugasInternal:
    return SuratTugasInternal(
        **AgendaStResponse.from_orm_item(st).model_dump(),
        pkpt=PkptRingkas.model_validate(pkpt) if pkpt else None,
    )


_SURAT_TUGAS = select(AgendaSuratTugas, PkptKegiatan).outerjoin(
    PkptKegiatan, AgendaSuratTugas.pkpt_id == PkptKegiatan.id
)


@router.get("/surat-tugas", response_model=ApiListResponse[SuratTugasInternal])
async def internal_list_surat_tugas(
    irban_id: str | None = Query(default=None, max_length=30),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[SuratTugasInternal]:
    """Surat Tugas beserta PKPT asalnya, dibaca SIPATUH saat LHP dicatat."""
    stmt = _SURAT_TUGAS.order_by(AgendaSuratTugas.tanggal_st.desc())
    if irban_id:
        # Penugasan lintas Irban bisa menghasilkan LHP di wilayah mana pun
        stmt = stmt.where(
            or_(AgendaSuratTugas.irban_id == irban_id, AgendaSuratTugas.irban_id.is_(None))
        )
    rows = (await db.execute(stmt)).all()
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="OK (Internal Read-Only Surat Tugas)",
        total=len(rows),
        data=[_surat_tugas(st, pkpt) for st, pkpt in rows],
    )


@router.get("/surat-tugas/{st_id}", response_model=ApiResponse[SuratTugasInternal])
async def internal_surat_tugas(
    st_id: str, db: AsyncSession = Depends(get_db_eaurel)
) -> ApiResponse[SuratTugasInternal]:
    row = (await db.execute(_SURAT_TUGAS.where(AgendaSuratTugas.id == st_id))).first()
    if row is None:
        raise NotFoundException(message="Surat Tugas tidak ditemukan.")
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="OK (Internal Read-Only Surat Tugas)",
        data=_surat_tugas(row[0], row[1]),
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
