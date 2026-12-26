"""Login satu kali untuk e-Aurel, SIPATUH, dan Besti-Konsel.

Token hanya menyatakan siapa akun EGOV-nya; hak akses tetap diperiksa di database aplikasi ini.
Nama cookie, penerbit, dan isi token harus sama dengan `sso.service.ts` di dua aplikasi lain.
"""

import hashlib
import hmac
import time
from typing import Any

from fastapi import Response
from jose import JWTError, jwt
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.exceptions import UnauthorizedException
from app.models.egov.user import EgovUser

SSO_COOKIE = "konsel_sso"
_PENERBIT = "inspektorat-konsel"
_COOKIE_APLIKASI_LAIN = (
    "sipatuh_access_token",
    "sipatuh_refresh_token",
    "access_token",
    "refresh_token",
    "csrf_token",
)
_UMUR_DETIK = 7 * 24 * 60 * 60


def _sidik(password_hash: str) -> str:
    """Ganti kata sandi di EGOV mengubah sidik ini, sehingga login bersama berakhir."""
    return hmac.new(
        settings.sso_secret.encode(), password_hash.encode(), hashlib.sha256
    ).hexdigest()


def pasang_sso(response: Response, akun: EgovUser, auth_time: int | None = None) -> None:
    if not settings.sso_secret or not akun.password:
        return
    now = int(time.time())
    token = jwt.encode(
        {
            "sub": str(akun.id),
            "type": "sso",
            "pwd": _sidik(akun.password),
            "auth_time": auth_time or now,
            "iss": _PENERBIT,
            "iat": now,
            "exp": now + _UMUR_DETIK,
        },
        settings.sso_secret,
        algorithm="HS256",
    )
    response.set_cookie(
        key=SSO_COOKIE,
        value=token,
        max_age=_UMUR_DETIK,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
        domain=settings.sso_cookie_domain or None,
    )


def hapus_sso(response: Response) -> None:
    if settings.sso_secret:
        response.delete_cookie(SSO_COOKIE, path="/", domain=settings.sso_cookie_domain or None)


def hapus_sesi_aplikasi_lain(response: Response) -> None:
    """Di portal, SIPATUH dan Besti-Konsel satu alamat dengan e-Aurel, jadi cookienya ikut dihapus.

    Tanpa ini, sesi pengguna sebelumnya masih terbuka di tab lain sampai token aksesnya habis.
    """
    for nama in _COOKIE_APLIKASI_LAIN:
        response.delete_cookie(nama, path="/")


def baca_sso(token: str | None) -> dict[str, Any]:
    if not settings.sso_secret or not token:
        raise UnauthorizedException(message="Silakan login terlebih dahulu.")
    try:
        payload = jwt.decode(token, settings.sso_secret, algorithms=["HS256"], issuer=_PENERBIT)
    except JWTError as exc:
        raise UnauthorizedException(message="Login bersama sudah berakhir.") from exc
    if payload.get("type") != "sso" or not payload.get("sub"):
        raise UnauthorizedException(message="Login bersama tidak valid.")
    return payload


async def akun_sso(egov_session: AsyncSession, payload: dict[str, Any]) -> EgovUser:
    akun = await egov_session.get(EgovUser, payload["sub"], populate_existing=True)
    if (
        akun is None
        or not akun.password
        or not hmac.compare_digest(_sidik(akun.password), str(payload.get("pwd", "")))
    ):
        raise UnauthorizedException(
            message="Akun atau kata sandi EGOV Anda sudah berubah. Silakan login kembali."
        )
    return akun
