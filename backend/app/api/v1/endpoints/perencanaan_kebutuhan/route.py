"""Usulan kebutuhan pengawasan. Admin Irban mengusulkan, administrator utama memutuskan."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, pastikan_wilayah, require_roles, wilayah
from app.api.v1.endpoints.perencanaan_kebutuhan.schema import KebutuhanInput, KebutuhanResponse
from app.api.v1.endpoints.pkpt.service import pastikan_pkpt
from app.core.csrf import verify_csrf
from app.core.exceptions import ForbiddenException
from app.global_schemas.response import ApiListResponse, ApiResponse, PaginationMeta
from app.models.eaurel.operational import KebutuhanPengawasan
from app.services.crud_service import CRUDBase

router = APIRouter(prefix="/perencanaan-kebutuhan", tags=["Perencanaan Kebutuhan"])
kebutuhan_crud = CRUDBase(KebutuhanPengawasan)
_pembaca = require_roles("superadmin", "admin_irban", "auditor")
_pengusul = require_roles("superadmin", "admin_irban")


async def _ambil_usulan(
    db: AsyncSession, kebutuhan_id: str, user: AuthenticatedUser
) -> KebutuhanPengawasan:
    item = pastikan_wilayah(
        await kebutuhan_crud.get(db, kebutuhan_id), user, "Usulan kebutuhan tidak ditemukan."
    )
    if user.role != "superadmin" and item.status != "Diusulkan":
        raise ForbiddenException(
            message="Usulan yang sudah diputuskan hanya dapat diubah administrator utama."
        )
    return item


async def _data(db: AsyncSession, payload: KebutuhanInput, user: AuthenticatedUser) -> dict:
    await pastikan_pkpt(db, payload.pkpt_id, user)
    data = payload.model_dump()
    if user.role != "superadmin":
        data["status"] = "Diusulkan"
    data["irban_id"] = wilayah(user) or payload.irban_id
    data["updated_by"] = user.username
    return data


@router.get("", response_model=ApiListResponse[KebutuhanResponse])
async def list_kebutuhan(
    tahun: int = Query(..., ge=2020, le=2035),
    user: AuthenticatedUser = Depends(_pembaca),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[KebutuhanResponse]:
    stmt = select(KebutuhanPengawasan).where(KebutuhanPengawasan.tahun == tahun)
    if batas := wilayah(user):
        stmt = stmt.where(KebutuhanPengawasan.irban_id == batas)
    rows = list(
        (await db.execute(stmt.order_by(KebutuhanPengawasan.created_at.desc()))).scalars().all()
    )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar kebutuhan berhasil dimuat.",
        total=len(rows),
        data=[KebutuhanResponse.model_validate(r) for r in rows],
        meta=PaginationMeta(total=len(rows), skip=0, limit=len(rows)),
    )


@router.post(
    "",
    response_model=ApiResponse[KebutuhanResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def create_kebutuhan(
    payload: KebutuhanInput,
    user: AuthenticatedUser = Depends(_pengusul),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[KebutuhanResponse]:
    data = await _data(db, payload, user)
    item = await kebutuhan_crud.create(db, obj_in={**data, "created_by": user.username})
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Usulan kebutuhan berhasil ditambahkan.",
        data=KebutuhanResponse.model_validate(item),
    )


@router.put(
    "/{kebutuhan_id}",
    response_model=ApiResponse[KebutuhanResponse],
    dependencies=[Depends(verify_csrf)],
)
async def update_kebutuhan(
    kebutuhan_id: str,
    payload: KebutuhanInput,
    user: AuthenticatedUser = Depends(_pengusul),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[KebutuhanResponse]:
    item = await _ambil_usulan(db, kebutuhan_id, user)
    item = await kebutuhan_crud.update(db, db_obj=item, obj_in=await _data(db, payload, user))
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Usulan kebutuhan berhasil diperbarui.",
        data=KebutuhanResponse.model_validate(item),
    )


@router.delete(
    "/{kebutuhan_id}", response_model=ApiResponse[dict], dependencies=[Depends(verify_csrf)]
)
async def delete_kebutuhan(
    kebutuhan_id: str,
    user: AuthenticatedUser = Depends(_pengusul),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[dict]:
    await kebutuhan_crud.remove(db, db_obj=await _ambil_usulan(db, kebutuhan_id, user))
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Usulan kebutuhan berhasil dihapus.",
        data={"id": kebutuhan_id, "deleted": True},
    )
