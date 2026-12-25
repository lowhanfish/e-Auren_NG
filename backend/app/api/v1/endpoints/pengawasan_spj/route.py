from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, require_roles
from app.api.v1.endpoints.pengawasan_spj.schema import SpjCreate, SpjResponse, SpjUpdate
from app.core.csrf import verify_csrf
from app.core.exceptions import NotFoundException
from app.global_schemas.response import ApiListResponse, ApiResponse, PaginationMeta
from app.models.eaurel.operational import PengawasanSpj
from app.services.crud_service import CRUDBase

router = APIRouter(prefix="/pengawasan-spj", tags=["Pengawasan Bulanan SPJ"])
spj_crud = CRUDBase(PengawasanSpj)


@router.get("", response_model=ApiListResponse[SpjResponse])
async def list_spj(
    periode_bulan: str | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    user: AuthenticatedUser = Depends(
        require_roles("superadmin", "admin_irban", "auditor", "bupati")
    ),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[SpjResponse]:
    stmt = select(PengawasanSpj)
    count_stmt = select(func.count()).select_from(PengawasanSpj)
    filters = []
    if periode_bulan:
        filters.append(PengawasanSpj.periode_bulan == periode_bulan)
    if user.role in {"admin_irban", "auditor"} and user.irban_id:
        filters.append(PengawasanSpj.irban_id == user.irban_id)
    if filters:
        stmt = stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    rows = list(
        (
            await db.execute(
                stmt.order_by(PengawasanSpj.periode_bulan.desc()).offset(skip).limit(limit)
            )
        )
        .scalars()
        .all()
    )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar pengawasan SPJ berhasil dimuat.",
        total=total,
        data=[SpjResponse.model_validate(r) for r in rows],
        meta=PaginationMeta(total=total, skip=skip, limit=limit),
    )


@router.post(
    "",
    response_model=ApiResponse[SpjResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def create_spj(
    payload: SpjCreate,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban", "auditor")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[SpjResponse]:
    data = payload.model_dump()
    data["created_by"] = user.username
    data["updated_by"] = user.username
    item = await spj_crud.create(
        db,
        obj_in=data,
        conflict_message=f"Nomor SPJ '{payload.nomor_spj}' sudah terdaftar.",
    )
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Dokumen SPJ berhasil ditambahkan.",
        data=SpjResponse.model_validate(item),
    )


@router.put(
    "/{spj_id}",
    response_model=ApiResponse[SpjResponse],
    dependencies=[Depends(verify_csrf)],
)
async def update_spj(
    spj_id: str,
    payload: SpjUpdate,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban", "auditor")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[SpjResponse]:
    item = await spj_crud.get(db, spj_id)
    if item is None:
        raise NotFoundException(message="Dokumen SPJ tidak ditemukan.")
    data = payload.model_dump(exclude_unset=True)
    data["updated_by"] = user.username
    updated = await spj_crud.update(db, db_obj=item, obj_in=data)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Dokumen SPJ berhasil diperbarui.",
        data=SpjResponse.model_validate(updated),
    )
