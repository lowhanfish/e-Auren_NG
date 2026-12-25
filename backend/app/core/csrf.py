import hmac

from fastapi import Request

from app.core.cookies import ACCESS_TOKEN_COOKIE, CSRF_TOKEN_COOKIE
from app.core.exceptions import ForbiddenException

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}


async def verify_csrf(request: Request) -> None:
    """Double-submit CSRF guard for state-changing requests authenticated by cookies."""
    if request.method.upper() in SAFE_METHODS:
        return

    cookie_token = request.cookies.get(CSRF_TOKEN_COOKIE)
    header_token = request.headers.get("X-CSRF-Token")

    # Enforce when auth cookie is present or CSRF cookie exists
    if not cookie_token and ACCESS_TOKEN_COOKIE not in request.cookies:
        return

    if not cookie_token or not header_token or not hmac.compare_digest(cookie_token, header_token):
        raise ForbiddenException(message="Token CSRF tidak valid atau tidak ditemukan.")
