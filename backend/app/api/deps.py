import hmac
from collections.abc import AsyncIterator, Callable
from dataclasses import dataclass

from fastapi import Depends, Header, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.endpoints.auth.service import resolve_current_access
from app.core.config import settings
from app.core.cookies import ACCESS_TOKEN_COOKIE
from app.core.exceptions import ForbiddenException, NotFoundException, UnauthorizedException
from app.core.riwayat import pelaku
from app.core.security import decode_access_token
from app.db.session_eaurel import EaurelSessionLocal
from app.db.session_egov import EgovSessionLocal
from app.db.session_simpeg import SimpegSessionLocal


@dataclass
class AuthenticatedUser:
    id: str
    egov_user_id: str
    username: str
    nama: str
    nip: str | None
    role: str
    irban_id: str | None
    jabatan: str | None = None
    unit_kerja: str | None = None


async def get_db_eaurel() -> AsyncIterator[AsyncSession]:
    async with EaurelSessionLocal() as session:
        yield session


async def get_db_egov() -> AsyncIterator[AsyncSession | None]:
    if EgovSessionLocal is None:
        yield None
        return
    async with EgovSessionLocal() as session:
        yield session


async def get_db_simpeg() -> AsyncIterator[AsyncSession | None]:
    if SimpegSessionLocal is None:
        yield None
        return
    async with SimpegSessionLocal() as session:
        yield session


def _extract_access_token(request: Request) -> str:
    cookie_token = request.cookies.get(ACCESS_TOKEN_COOKIE)
    if cookie_token:
        return cookie_token
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header[7:].strip()
    raise UnauthorizedException(message="Silakan login terlebih dahulu.")


async def get_current_user(
    request: Request, db: AsyncSession = Depends(get_db_eaurel)
) -> AuthenticatedUser:
    token = _extract_access_token(request)
    payload = decode_access_token(token)
    # Pencabutan dan perubahan hak akses berlaku saat itu juga, bukan menunggu token habis
    payload |= await resolve_current_access(db, str(payload.get("sub", "")))
    pelaku.set((str(payload.get("username", "")), str(payload.get("nama", ""))))
    return AuthenticatedUser(
        id=str(payload.get("sub", "")),
        egov_user_id=str(payload.get("egov_user_id", "")),
        username=str(payload.get("username", "")),
        nama=str(payload.get("nama", "")),
        nip=payload.get("nip"),
        role=str(payload.get("role", "auditor")),
        irban_id=payload.get("irban_id"),
        jabatan=payload.get("jabatan"),
        unit_kerja=payload.get("unit_kerja"),
    )


def require_roles(*allowed_roles: str) -> Callable:
    async def _role_checker(
        user: AuthenticatedUser = Depends(get_current_user),
    ) -> AuthenticatedUser:
        if user.role not in allowed_roles and user.role != "superadmin":
            raise ForbiddenException(
                message=f"Peran '{user.role}' tidak memiliki akses untuk tindakan ini."
            )
        return user

    return _role_checker


def wilayah(user: AuthenticatedUser) -> str | None:
    """Irban yang membatasi pengguna; None berarti boleh menjangkau semua wilayah."""
    return user.irban_id if user.role in {"admin_irban", "auditor"} else None


def pastikan_wilayah[T](item: T | None, user: AuthenticatedUser, pesan: str) -> T:
    """Data di luar wilayah dijawab sama seperti data yang tidak ada."""
    batas = wilayah(user)
    if item is None or (batas and item.irban_id != batas):  # type: ignore[attr-defined]
        raise NotFoundException(message=pesan)
    return item


async def verify_internal_api_key(
    x_internal_api_key: str | None = Header(default=None, alias="X-Internal-API-Key"),
) -> None:
    # Nilai bawaan tertulis di kode sumber, jadi tidak boleh membuka data di produksi
    if settings.is_production and settings.internal_api_key.startswith("change-me"):
        raise UnauthorizedException(message="Kunci API internal belum diatur.")
    if not x_internal_api_key or not hmac.compare_digest(
        x_internal_api_key, settings.internal_api_key
    ):
        raise UnauthorizedException(message="Kunci API internal tidak valid.")
