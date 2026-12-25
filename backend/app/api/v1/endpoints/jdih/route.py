from fastapi import APIRouter, Depends, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, require_roles
from app.core.csrf import verify_csrf
from app.core.exceptions import NotFoundException
from app.global_schemas.response import ApiListResponse, ApiResponse, BaseDTO, PaginationMeta
from app.models.eaurel.operational import JdihDokumen
from app.services.crud_service import CRUDBase

router = APIRouter(prefix="/jdih", tags=["JDIH Pengawasan"])
jdih_crud = CRUDBase(JdihDokumen)


class JdihCreate(BaseModel):
    nomor_peraturan: str = Field(..., min_length=3, max_length=120)
    judul: str = Field(..., min_length=5, max_length=300)
    jenis: str = Field(..., min_length=2, max_length=60)
    tahun: int = Field(..., ge=1990, le=2035)
    ringkasan: str | None = None
    file_url: str | None = Field(default=None, max_length=500)
    status_berlaku: str = Field(default="Berlaku", max_length=30)


class JdihResponse(BaseDTO):
    id: str
    nomor_peraturan: str
    judul: str
    jenis: str
    tahun: int
    ringkasan: str | None = None
    file_url: str | None = None
    status_berlaku: str


@router.get("", response_model=ApiListResponse[JdihResponse])
async def list_jdih(
    search: str | None = Query(default=None),
    jenis: str | None = Query(default=None),
    tahun: int | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[JdihResponse]:
    stmt = select(JdihDokumen)
    count_stmt = select(func.count()).select_from(JdihDokumen)
    filters = []
    if jenis:
        filters.append(JdihDokumen.jenis == jenis)
    if tahun:
        filters.append(JdihDokumen.tahun == tahun)
    if search:
        q = f"%{search.strip()}%"
        filters.append(or_(JdihDokumen.judul.ilike(q), JdihDokumen.nomor_peraturan.ilike(q)))
    if filters:
        stmt = stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    rows = list(
        (
            await db.execute(
                stmt.order_by(JdihDokumen.tahun.desc(), JdihDokumen.created_at.desc())
                .offset(skip)
                .limit(limit)
            )
        )
        .scalars()
        .all()
    )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar regulasi JDIH berhasil dimuat.",
        total=total,
        data=[JdihResponse.model_validate(r) for r in rows],
        meta=PaginationMeta(total=total, skip=skip, limit=limit),
    )


@router.post(
    "",
    response_model=ApiResponse[JdihResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def create_jdih(
    payload: JdihCreate,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[JdihResponse]:
    data = payload.model_dump()
    data["created_by"] = user.username
    data["updated_by"] = user.username
    item = await jdih_crud.create(
        db,
        obj_in=data,
        conflict_message=f"Nomor peraturan '{payload.nomor_peraturan}' sudah terdaftar.",
    )
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Dokumen JDIH berhasil ditambahkan.",
        data=JdihResponse.model_validate(item),
    )


@router.delete(
    "/{doc_id}",
    response_model=ApiResponse[dict],
    dependencies=[Depends(verify_csrf)],
)
async def delete_jdih(
    doc_id: str,
    _: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[dict]:
    item = await jdih_crud.get(db, doc_id)
    if item is None:
        raise NotFoundException(message="Dokumen JDIH tidak ditemukan.")
    await jdih_crud.remove(db, db_obj=item)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Dokumen JDIH berhasil dihapus.",
        data={"id": doc_id, "deleted": True},
    )
