import logging

from fastapi import APIRouter, Depends, Request, Response, status
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import (
    AuthenticatedUser,
    get_current_user,
    get_db_eaurel,
    get_db_egov,
    get_db_simpeg,
)
from app.api.v1.endpoints.auth.schema import AuthSessionResponse, LoginRequest, UserProfileDTO
from app.api.v1.endpoints.auth.service import (
    AksesDitolakException,
    authenticate_user,
    buka_akses,
    resolve_current_access,
    resolve_current_identity,
)
from app.api.v1.endpoints.auth.sso import (
    SSO_COOKIE,
    akun_sso,
    baca_sso,
    hapus_sesi_aplikasi_lain,
    hapus_sso,
    pasang_sso,
)
from app.core.config import settings
from app.core.cookies import REFRESH_TOKEN_COOKIE, clear_auth_cookies, set_auth_cookies
from app.core.exceptions import UnauthorizedException
from app.core.rate_limit import catat_login_gagal, periksa_login
from app.core.security import create_token_pair, decode_refresh_token
from app.global_schemas.response import ApiResponse
from app.models.egov.user import EgovUser

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Auth (SSO EGOV + SIMPEG)"])


def _buka_sesi(
    user: UserProfileDTO, mode: str, response: Response
) -> ApiResponse[AuthSessionResponse]:
    claims = {
        "sub": user.id,
        "egov_user_id": user.egov_user_id,
        "username": user.username,
        "nama": user.nama,
        "nip": user.nip,
        "role": user.role,
        "irban_id": user.irban_id,
        "jabatan": user.jabatan,
        "unit_kerja": user.unit_kerja,
    }
    access_token, refresh_token = create_token_pair(claims)
    csrf_token = set_auth_cookies(response, access_token, refresh_token)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message=f"Login berhasil ({mode.upper()}).",
        data=AuthSessionResponse(user=user, csrf_token=csrf_token, mode=mode),
    )


@router.post("/login", response_model=ApiResponse[AuthSessionResponse])
async def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    eaurel_db: AsyncSession = Depends(get_db_eaurel),
    egov_db: AsyncSession | None = Depends(get_db_egov),
    simpeg_db: AsyncSession | None = Depends(get_db_simpeg),
) -> ApiResponse[AuthSessionResponse] | JSONResponse:
    alamat = request.client.host if request.client else "-"
    periksa_login(alamat, payload.identifier)
    try:
        user, mode = await authenticate_user(
            identifier=payload.identifier,
            password=payload.password,
            eaurel_session=eaurel_db,
            egov_session=egov_db,
            simpeg_session=simpeg_db,
        )
    except UnauthorizedException:
        catat_login_gagal(alamat, payload.identifier)
        raise
    except AksesDitolakException as exc:
        # Halaman masuk ini dipakai bersama: haknya mungkin ada di SIPATUH atau Besti-Konsel
        ditolak = JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "statusCode": exc.status_code,
                "message": exc.message,
                "errors": None,
            },
        )
        clear_auth_cookies(ditolak)
        hapus_sesi_aplikasi_lain(ditolak)
        pasang_sso(ditolak, exc.akun)
        return ditolak
    hapus_sesi_aplikasi_lain(response)
    if egov_db is not None:
        akun = await egov_db.get(EgovUser, user.egov_user_id)
        if akun is not None:
            pasang_sso(response, akun)
    return _buka_sesi(user, mode, response)


@router.post("/sso", response_model=ApiResponse[AuthSessionResponse])
async def login_sso(
    request: Request,
    response: Response,
    eaurel_db: AsyncSession = Depends(get_db_eaurel),
    egov_db: AsyncSession | None = Depends(get_db_egov),
    simpeg_db: AsyncSession | None = Depends(get_db_simpeg),
) -> ApiResponse[AuthSessionResponse]:
    """Masuk memakai login bersama dari SIPATUH atau Besti-Konsel."""
    payload = baca_sso(request.cookies.get(SSO_COOKIE))
    if egov_db is None:
        raise UnauthorizedException(message="Silakan login terlebih dahulu.")
    akun = await akun_sso(egov_db, payload)
    user = await buka_akses(akun, eaurel_db, simpeg_db)
    return _buka_sesi(user, "sso", response)


@router.post("/refresh", response_model=ApiResponse[AuthSessionResponse])
async def refresh_session(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db_eaurel),
    egov_db: AsyncSession | None = Depends(get_db_egov),
    simpeg_db: AsyncSession | None = Depends(get_db_simpeg),
) -> ApiResponse[AuthSessionResponse]:
    refresh_token = request.cookies.get(REFRESH_TOKEN_COOKIE)
    if not refresh_token:
        raise UnauthorizedException(message="Refresh token tidak ditemukan.")
    payload = decode_refresh_token(refresh_token)
    claims = {
        "sub": str(payload.get("sub", "")),
        "egov_user_id": str(payload.get("egov_user_id", "")),
        "username": str(payload.get("username", "")),
        "nama": str(payload.get("nama", "")),
        "nip": payload.get("nip"),
        "role": str(payload.get("role", "auditor")),
        "irban_id": payload.get("irban_id"),
        "jabatan": payload.get("jabatan"),
        "unit_kerja": payload.get("unit_kerja"),
    }
    if settings.sso_secret and egov_db is not None:
        # Keluar atau berganti akun di satu aplikasi berlaku juga di sini
        sso = baca_sso(request.cookies.get(SSO_COOKIE))
        if sso["sub"] != claims["egov_user_id"]:
            raise UnauthorizedException(message="Login bersama sudah berganti akun.")
        try:
            pasang_sso(response, await akun_sso(egov_db, sso), sso.get("auth_time"))
        except SQLAlchemyError as exc:
            logger.warning("EGOV tidak terjangkau saat memeriksa login bersama: %s", exc)
    claims |= await resolve_current_access(db, claims["sub"])
    claims |= await resolve_current_identity(egov_db, simpeg_db, claims["egov_user_id"])
    new_access, new_refresh = create_token_pair(claims)
    csrf_token = set_auth_cookies(response, new_access, new_refresh)
    user = UserProfileDTO(id=claims["sub"], **claims)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Sesi berhasil diperbarui.",
        data=AuthSessionResponse(user=user, csrf_token=csrf_token, mode="refresh"),
    )


@router.post("/logout", response_model=ApiResponse[dict])
async def logout(response: Response) -> ApiResponse[dict]:
    clear_auth_cookies(response)
    hapus_sesi_aplikasi_lain(response)
    hapus_sso(response)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Logout berhasil.",
        data={"logged_out": True},
    )


@router.get("/me", response_model=ApiResponse[UserProfileDTO])
async def me(
    user: AuthenticatedUser = Depends(get_current_user),
) -> ApiResponse[UserProfileDTO]:
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Profil pengguna aktif.",
        data=UserProfileDTO(
            id=user.id,
            egov_user_id=user.egov_user_id,
            username=user.username,
            nama=user.nama,
            nip=user.nip,
            role=user.role,
            irban_id=user.irban_id,
            jabatan=user.jabatan,
            unit_kerja=user.unit_kerja,
        ),
    )
