"""Klien HTTP read-only untuk layanan saudara. Hanya menyediakan GET."""

import logging
from typing import Any, Literal

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

StatusSumber = Literal[
    "terhubung",
    "belum_dikonfigurasi",
    "ditolak",
    "tidak_ditemukan",
    "tidak_terjangkau",
    "respons_tidak_valid",
]


class IntegrationError(Exception):
    def __init__(self, status: StatusSumber, message: str) -> None:
        self.status: StatusSumber = status
        self.message = message
        super().__init__(message)


def build_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(timeout=settings.integration_timeout_seconds)


async def get_json(
    layanan: str,
    base_url: str,
    path: str,
    *,
    params: dict[str, Any] | None = None,
    bearer_token: str | None = None,
) -> Any:
    if not base_url:
        raise IntegrationError("belum_dikonfigurasi", f"Alamat API {layanan} belum diisi.")

    headers = {"Accept": "application/json"}
    if bearer_token:
        headers["Authorization"] = f"Bearer {bearer_token}"

    try:
        async with build_client() as client:
            resp = await client.get(
                f"{base_url.rstrip('/')}/{path.lstrip('/')}", params=params, headers=headers
            )
    except httpx.HTTPError as exc:
        logger.warning("%s tidak terjangkau: %s", layanan, type(exc).__name__)
        raise IntegrationError("tidak_terjangkau", f"{layanan} tidak dapat dijangkau.") from exc

    if resp.status_code in (401, 403):
        logger.warning("%s menolak akses layanan (HTTP %s)", layanan, resp.status_code)
        raise IntegrationError("ditolak", f"{layanan} menolak kredensial layanan e-Aurel.")
    if resp.status_code == 404:
        raise IntegrationError("tidak_ditemukan", f"Data tidak ditemukan di {layanan}.")
    if resp.status_code != 200:
        logger.warning("%s menjawab HTTP %s", layanan, resp.status_code)
        raise IntegrationError(
            "respons_tidak_valid", f"{layanan} menjawab HTTP {resp.status_code}."
        )
    try:
        return resp.json()
    except ValueError as exc:
        raise IntegrationError(
            "respons_tidak_valid", f"Respons {layanan} tidak dapat dibaca."
        ) from exc
