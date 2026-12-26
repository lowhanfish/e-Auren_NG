from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, pastikan_wilayah, require_roles, wilayah
from app.api.v1.endpoints.simpel_desa.schema import DesaInput, DesaResponse
from app.core.csrf import verify_csrf
from app.global_schemas.response import ApiListResponse, ApiResponse, PaginationMeta
from app.models.eaurel.operational import DesaPengawasan
from app.services.crud_service import CRUDBase

router = APIRouter(prefix="/simpel-desa", tags=["SIMPEL DESA"])
desa_crud = CRUDBase(DesaPengawasan)
_pelaksana = require_roles("superadmin", "admin_irban", "auditor")
_pengelola = require_roles("superadmin", "admin_irban")


async def _ambil(db: AsyncSession, desa_id: str, user: AuthenticatedUser) -> DesaPengawasan:
    return pastikan_wilayah(await desa_crud.get(db, desa_id), user, "Data desa tidak ditemukan.")


def _data(payload: DesaInput, user: AuthenticatedUser) -> dict:
    data = payload.model_dump()
    data["irban_id"] = wilayah(user) or payload.irban_id
    data["updated_by"] = user.username
    return data


def _pesan_ganda(payload: DesaInput) -> str:
    return (
        f"{payload.desa}, Kecamatan {payload.kecamatan}, sudah terdaftar untuk tahun "
        f"{payload.tahun}."
    )


@router.get("", response_model=ApiListResponse[DesaResponse])
async def list_desa(
    tahun: int = Query(..., ge=2020, le=2035),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=500, ge=1, le=500),
    user: AuthenticatedUser = Depends(_pelaksana),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[DesaResponse]:
    stmt = select(DesaPengawasan).where(DesaPengawasan.tahun == tahun)
    if batas := wilayah(user):
        stmt = stmt.where(DesaPengawasan.irban_id == batas)
    rows = list((await db.execute(stmt)).scalars().all())
    # Paling berisiko dulu, lalu yang mengelola uang paling besar
    rows.sort(key=lambda d: (-d.skor_risiko, -(d.pagu_dana_desa + d.pagu_add), d.desa))
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar desa berhasil dimuat.",
        total=len(rows),
        data=[DesaResponse.model_validate(r) for r in rows[skip : skip + limit]],
        meta=PaginationMeta(total=len(rows), skip=skip, limit=limit),
    )


@router.post(
    "",
    response_model=ApiResponse[DesaResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def create_desa(
    payload: DesaInput,
    user: AuthenticatedUser = Depends(_pelaksana),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[DesaResponse]:
    item = await desa_crud.create(
        db,
        obj_in={**_data(payload, user), "created_by": user.username},
        conflict_message=_pesan_ganda(payload),
    )
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Data desa berhasil ditambahkan.",
        data=DesaResponse.model_validate(item),
    )


@router.put(
    "/{desa_id}", response_model=ApiResponse[DesaResponse], dependencies=[Depends(verify_csrf)]
)
async def update_desa(
    desa_id: str,
    payload: DesaInput,
    user: AuthenticatedUser = Depends(_pelaksana),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[DesaResponse]:
    item = await _ambil(db, desa_id, user)
    item = await desa_crud.update(
        db, db_obj=item, obj_in=_data(payload, user), conflict_message=_pesan_ganda(payload)
    )
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Data desa berhasil diperbarui.",
        data=DesaResponse.model_validate(item),
    )


@router.delete("/{desa_id}", response_model=ApiResponse[dict], dependencies=[Depends(verify_csrf)])
async def delete_desa(
    desa_id: str,
    user: AuthenticatedUser = Depends(_pengelola),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[dict]:
    await desa_crud.remove(db, db_obj=await _ambil(db, desa_id, user))
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Data desa berhasil dihapus.",
        data={"id": desa_id, "deleted": True},
    )
