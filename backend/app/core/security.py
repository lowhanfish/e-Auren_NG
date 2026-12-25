from datetime import UTC, datetime, timedelta
from typing import Any

import bcrypt
from jose import JWTError, jwt

from app.core.config import settings
from app.core.exceptions import UnauthorizedException


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against bcrypt hash stored in EGOV (compatible with $2y$/$2b$/$2a$)."""
    if not plain_password or not hashed_password:
        return False
    normalized = hashed_password
    if normalized.startswith("$2y$"):
        normalized = "$2b$" + normalized[4:]
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), normalized.encode("utf-8"))
    except ValueError:
        return False


def hash_password(plain_password: str) -> str:
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")


def create_token(
    payload: dict[str, Any],
    *,
    token_type: str,
    expires_delta: timedelta,
    secret: str,
) -> str:
    now = datetime.now(UTC)
    to_encode = {
        **payload,
        "type": token_type,
        "iat": int(now.timestamp()),
        "exp": int((now + expires_delta).timestamp()),
    }
    return jwt.encode(to_encode, secret, algorithm=settings.jwt_algorithm)


def create_token_pair(user_claims: dict[str, Any]) -> tuple[str, str]:
    access_token = create_token(
        user_claims,
        token_type="access",
        expires_delta=timedelta(minutes=settings.access_token_expire_minutes),
        secret=settings.jwt_access_secret,
    )
    refresh_token = create_token(
        user_claims,
        token_type="refresh",
        expires_delta=timedelta(days=settings.refresh_token_expire_days),
        secret=settings.jwt_refresh_secret,
    )
    return access_token, refresh_token


def decode_access_token(token: str) -> dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.jwt_access_secret, algorithms=[settings.jwt_algorithm])
    except JWTError as exc:
        raise UnauthorizedException(message="Access token tidak valid atau kedaluwarsa.") from exc
    if payload.get("type") != "access":
        raise UnauthorizedException(message="Jenis token tidak valid.")
    return payload


def decode_refresh_token(token: str) -> dict[str, Any]:
    try:
        payload = jwt.decode(
            token, settings.jwt_refresh_secret, algorithms=[settings.jwt_algorithm]
        )
    except JWTError as exc:
        raise UnauthorizedException(message="Refresh token tidak valid atau kedaluwarsa.") from exc
    if payload.get("type") != "refresh":
        raise UnauthorizedException(message="Jenis token tidak valid.")
    return payload
