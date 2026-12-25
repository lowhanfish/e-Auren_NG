from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, require_roles
from app.api.v1.endpoints.pkpt.schema import PkptCreate, PkptResponse, PkptUpdate
from app.api.v1.endpoints.pkpt.service import (
    create_pkpt,
    delete_pkpt,
    get_pkpt_or_404,
    list_pkpt,
    update_pkpt,
)
from app.core.csrf import verify_csrf
from app.global_schemas.response import ApiListResponse, ApiResponse, PaginationMeta

router = APIRouter(prefix="/pkpt", tags=["PKPT Berbasis Risiko"])


@router.get("", response_model=ApiListResponse[PkptResponse])
async def get_pkpt_list(
    search: str | None = Query(default=None),
    jenis: str | None = Query(default=None),
    tahun: int | None = Query(default=None, ge=2020, le=2035),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=200),
    user: AuthenticatedUser = Depends(
        require_roles("superadmin", "admin_irban", "auditor", "bupati")
    ),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[PkptResponse]:
    scoped_irban = user.irban_id if user.role in {"admin_irban", "auditor"} else None
    total, items = await list_pkpt(
        db,
        search=search,
        jenis=jenis,
        tahun=tahun,
        irban_id=scoped_irban,
        skip=skip,
        limit=limit,
    )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar PKPT berhasil dimuat.",
        total=total,
        data=[PkptResponse.model_validate(item) for item in items],
        meta=PaginationMeta(total=total, skip=skip, limit=limit),
    )


@router.get("/{pkpt_id}", response_model=ApiResponse[PkptResponse])
async def get_pkpt_detail(
    pkpt_id: str,
    _: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban", "auditor", "bupati")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[PkptResponse]:
    item = await get_pkpt_or_404(db, pkpt_id)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Detail kegiatan PKPT berhasil dimuat.",
        data=PkptResponse.model_validate(item),
    )


@router.post(
    "",
    response_model=ApiResponse[PkptResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def create_pkpt_item(
    payload: PkptCreate,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[PkptResponse]:
    item = await create_pkpt(db, payload, actor=user.username)
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Kegiatan PKPT berhasil ditambahkan.",
        data=PkptResponse.model_validate(item),
    )


@router.put(
    "/{pkpt_id}",
    response_model=ApiResponse[PkptResponse],
    dependencies=[Depends(verify_csrf)],
)
async def update_pkpt_item(
    pkpt_id: str,
    payload: PkptUpdate,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[PkptResponse]:
    item = await update_pkpt(db, pkpt_id, payload, actor=user.username)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Kegiatan PKPT berhasil diperbarui.",
        data=PkptResponse.model_validate(item),
    )


@router.delete(
    "/{pkpt_id}",
    response_model=ApiResponse[dict],
    dependencies=[Depends(verify_csrf)],
)
async def delete_pkpt_item(
    pkpt_id: str,
    _: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[dict]:
    await delete_pkpt(db, pkpt_id)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Kegiatan PKPT berhasil dihapus.",
        data={"id": pkpt_id, "deleted": True},
    )
