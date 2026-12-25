"""Pendaftaran akun EGOV ke e-Aurel beserta peran dan wilayah Irban.

Administrator utama (`superadmin`) mengelola semua akun. Administrator modul
(`admin_modul`) hanya mengelola pengguna biasa di e-Aurel: ia tidak bisa mengangkat,
mengubah, atau menonaktifkan sesama administrator.
"""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import or_, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, get_db_egov, require_roles
from app.api.v1.endpoints.administrasi.schema import (
    AkunEgov,
    PenggunaCreate,
    PenggunaResponse,
    PenggunaUpdate,
)
from app.core.csrf import verify_csrf
from app.core.exceptions import (
    AppException,
    BadRequestException,
    ForbiddenException,
    NotFoundException,
)
from app.db.transaction import commit_or_raise_unique_conflict
from app.global_schemas.response import ApiListResponse, ApiResponse, PaginationMeta
from app.models.eaurel.auth import UserAccess
from app.models.egov.user import EgovUser

router = APIRouter(prefix="/administrasi", tags=["Administrasi Pengguna"])
_pengelola = require_roles("superadmin", "admin_modul")
_PERAN_ADMIN = {"superadmin", "admin_modul"}


def _cek_wewenang(user: AuthenticatedUser, *peran: str) -> None:
    if user.role != "superadmin" and _PERAN_ADMIN.intersection(peran):
        raise ForbiddenException(
            message="Hanya administrator utama yang dapat mengatur akun administrator."
        )


async def _cari_egov(db: AsyncSession | None, stmt) -> list[EgovUser]:
    if db is None:
        raise AppException(status.HTTP_503_SERVICE_UNAVAILABLE, "Database EGOV belum dihubungkan.")
    try:
        return list((await db.execute(stmt)).scalars())
    except (SQLAlchemyError, OSError) as exc:
        raise AppException(
            status.HTTP_503_SERVICE_UNAVAILABLE, "Database EGOV tidak dapat dijangkau."
        ) from exc


@router.get("/pengguna", response_model=ApiListResponse[PenggunaResponse])
async def list_pengguna(
    _: AuthenticatedUser = Depends(_pengelola),
    db: AsyncSession = Depends(get_db_eaurel),
    egov_db: AsyncSession | None = Depends(get_db_egov),
) -> ApiListResponse[PenggunaResponse]:
    rows = list((await db.execute(select(UserAccess).order_by(UserAccess.username))).scalars())
    data = [PenggunaResponse.model_validate(r) for r in rows]
    # Username dan NIP milik EGOV; salinan di e-Aurel hanya label cadangan saat EGOV mati
    try:
        ids = [r.egov_user_id for r in rows]
        akun = {
            a.id: a for a in await _cari_egov(egov_db, select(EgovUser).where(EgovUser.id.in_(ids)))
        }
    except AppException:
        akun = {}
    for item in data:
        if terkini := akun.get(item.egov_user_id):
            item.username, item.nip = terkini.username, terkini.nama_nip
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar pengguna berhasil dimuat.",
        total=len(rows),
        data=data,
        meta=PaginationMeta(total=len(rows), skip=0, limit=len(rows)),
    )


@router.get("/akun-egov", response_model=ApiResponse[list[AkunEgov]])
async def cari_akun_egov(
    q: str = Query(min_length=3, max_length=100),
    _: AuthenticatedUser = Depends(_pengelola),
    db: AsyncSession = Depends(get_db_eaurel),
    egov_db: AsyncSession | None = Depends(get_db_egov),
) -> ApiResponse[list[AkunEgov]]:
    kunci = q.strip()
    akun = await _cari_egov(
        egov_db,
        select(EgovUser)
        .where(
            or_(
                EgovUser.username.contains(kunci, autoescape=True),
                EgovUser.nama_nip.contains(kunci, autoescape=True),
            )
        )
        .order_by(EgovUser.username)
        .limit(10),
    )
    ids = [str(a.id) for a in akun]
    terdaftar = set(
        (
            await db.execute(
                select(UserAccess.egov_user_id).where(UserAccess.egov_user_id.in_(ids))
            )
        ).scalars()
    )
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Hasil pencarian akun EGOV.",
        data=[
            AkunEgov(
                egov_user_id=str(a.id),
                username=a.username,
                nip=a.nama_nip,
                terdaftar=str(a.id) in terdaftar,
            )
            for a in akun
        ],
    )


@router.post(
    "/pengguna",
    response_model=ApiResponse[PenggunaResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def create_pengguna(
    payload: PenggunaCreate,
    user: AuthenticatedUser = Depends(_pengelola),
    db: AsyncSession = Depends(get_db_eaurel),
    egov_db: AsyncSession | None = Depends(get_db_egov),
) -> ApiResponse[PenggunaResponse]:
    _cek_wewenang(user, payload.role)
    akun = await _cari_egov(egov_db, select(EgovUser).where(EgovUser.id == payload.egov_user_id))
    if not akun:
        raise NotFoundException(message="Akun EGOV tidak ditemukan.")
    item = UserAccess(
        egov_user_id=str(akun[0].id),
        username=akun[0].username,
        nip=akun[0].nama_nip,
        role=payload.role,
        irban_id=payload.irban_id,
        created_by=user.username,
        updated_by=user.username,
    )
    db.add(item)
    await commit_or_raise_unique_conflict(db, "Akun ini sudah terdaftar di e-Aurel.")
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Pengguna berhasil didaftarkan.",
        data=PenggunaResponse.model_validate(item),
    )


@router.put(
    "/pengguna/{pengguna_id}",
    response_model=ApiResponse[PenggunaResponse],
    dependencies=[Depends(verify_csrf)],
)
async def update_pengguna(
    pengguna_id: str,
    payload: PenggunaUpdate,
    user: AuthenticatedUser = Depends(_pengelola),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[PenggunaResponse]:
    item = await db.get(UserAccess, pengguna_id)
    if item is None:
        raise NotFoundException(message="Pengguna tidak ditemukan.")
    _cek_wewenang(user, item.role, payload.role)
    if item.id == user.id and (payload.role != "superadmin" or not payload.is_active):
        raise BadRequestException(message="Anda tidak dapat mencabut akses akun sendiri.")
    item.role = payload.role
    item.irban_id = payload.irban_id
    item.is_active = payload.is_active
    item.updated_by = user.username
    await commit_or_raise_unique_conflict(db)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Hak akses berhasil diperbarui.",
        data=PenggunaResponse.model_validate(item),
    )
