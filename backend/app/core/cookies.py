import secrets

from fastapi import Response

from app.core.config import settings

# Prefixed cookie names so e-Aurel never collides with SIPATUH/Besti-Konsel on localhost
ACCESS_TOKEN_COOKIE = "eaurel_access_token"
REFRESH_TOKEN_COOKIE = "eaurel_refresh_token"
CSRF_TOKEN_COOKIE = "eaurel_csrf_token"


def set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str,
    csrf_token: str | None = None,
) -> str:
    token_csrf = csrf_token or secrets.token_urlsafe(32)
    domain = settings.cookie_domain or None

    response.set_cookie(
        key=ACCESS_TOKEN_COOKIE,
        value=access_token,
        max_age=settings.access_token_expire_minutes * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
        domain=domain,
    )
    response.set_cookie(
        key=REFRESH_TOKEN_COOKIE,
        value=refresh_token,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
        domain=domain,
    )
    # Readable by JS so frontend api_secure.ts can attach X-CSRF-Token header
    response.set_cookie(
        key=CSRF_TOKEN_COOKIE,
        value=token_csrf,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        httponly=False,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
        domain=domain,
    )
    return token_csrf


def clear_auth_cookies(response: Response) -> None:
    domain = settings.cookie_domain or None
    for key in (ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, CSRF_TOKEN_COOKIE):
        response.delete_cookie(key=key, path="/", domain=domain)
