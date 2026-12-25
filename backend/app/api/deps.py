import hmac
from collections.abc import AsyncIterator, Callable
from dataclasses import dataclass

from fastapi import Depends, Header, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.cookies import ACCESS_TOKEN_COOKIE
from app.core.exceptions import ForbiddenException, UnauthorizedException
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


async def get_current_user(request: Request) -> AuthenticatedUser:
    token = _extract_access_token(request)
    payload = decode_access_token(token)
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


async def verify_internal_api_key(
    x_internal_api_key: str | None = Header(default=None, alias="X-Internal-API-Key"),
) -> None:
    if not x_internal_api_key or not hmac.compare_digest(
        x_internal_api_key, settings.internal_api_key
    ):
        raise UnauthorizedException(message="Kunci API internal tidak valid.")
