from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, require_roles
from app.api.v1.endpoints.pencegahan.schema import PencegahanInput, PencegahanResponse
from app.core.csrf import verify_csrf
from app.core.exceptions import NotFoundException
from app.global_schemas.response import ApiListResponse, ApiResponse, PaginationMeta
from app.models.eaurel.operational import PencegahanKegiatan
from app.services.crud_service import CRUDBase

router = APIRouter(prefix="/pencegahan", tags=["Pencegahan & Integritas"])
kegiatan_crud = CRUDBase(PencegahanKegiatan)
_pelaksana = require_roles("superadmin", "admin_irban", "auditor")
_pengelola = require_roles("superadmin", "admin_irban")


async def _ambil(db: AsyncSession, kegiatan_id: str) -> PencegahanKegiatan:
    item = await kegiatan_crud.get(db, kegiatan_id)
    if item is None:
        raise NotFoundException(message="Kegiatan pencegahan tidak ditemukan.")
    return item


@router.get("", response_model=ApiListResponse[PencegahanResponse])
async def list_kegiatan(
    tahun: int = Query(..., ge=2020, le=2035),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=500, ge=1, le=500),
    _: AuthenticatedUser = Depends(_pelaksana),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[PencegahanResponse]:
    saring = PencegahanKegiatan.tahun == tahun
    total = int(
        (
            await db.execute(select(func.count()).select_from(PencegahanKegiatan).where(saring))
        ).scalar_one()
    )
    stmt = (
        select(PencegahanKegiatan)
        .where(saring)
        .order_by(PencegahanKegiatan.updated_at.desc(), PencegahanKegiatan.id)
        .offset(skip)
        .limit(limit)
    )
    rows = (await db.execute(stmt)).scalars().all()
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar kegiatan pencegahan berhasil dimuat.",
        total=total,
        data=[PencegahanResponse.model_validate(r) for r in rows],
        meta=PaginationMeta(total=total, skip=skip, limit=limit),
    )


@router.post(
    "",
    response_model=ApiResponse[PencegahanResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def create_kegiatan(
    payload: PencegahanInput,
    user: AuthenticatedUser = Depends(_pelaksana),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[PencegahanResponse]:
    item = await kegiatan_crud.create(
        db,
        obj_in={
            **payload.model_dump(),
            "created_by": user.username,
            "updated_by": user.username,
        },
    )
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Kegiatan pencegahan berhasil ditambahkan.",
        data=PencegahanResponse.model_validate(item),
    )


@router.put(
    "/{kegiatan_id}",
    response_model=ApiResponse[PencegahanResponse],
    dependencies=[Depends(verify_csrf)],
)
async def update_kegiatan(
    kegiatan_id: str,
    payload: PencegahanInput,
    user: AuthenticatedUser = Depends(_pelaksana),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[PencegahanResponse]:
    item = await kegiatan_crud.update(
        db,
        db_obj=await _ambil(db, kegiatan_id),
        obj_in={**payload.model_dump(), "updated_by": user.username},
    )
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Kegiatan pencegahan berhasil diperbarui.",
        data=PencegahanResponse.model_validate(item),
    )


@router.delete(
    "/{kegiatan_id}", response_model=ApiResponse[dict], dependencies=[Depends(verify_csrf)]
)
async def delete_kegiatan(
    kegiatan_id: str,
    _: AuthenticatedUser = Depends(_pengelola),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[dict]:
    await kegiatan_crud.remove(db, db_obj=await _ambil(db, kegiatan_id))
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Kegiatan pencegahan berhasil dihapus.",
        data={"id": kegiatan_id, "deleted": True},
    )
