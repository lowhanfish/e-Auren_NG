from collections.abc import AsyncIterator, Callable

import httpx
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.api.deps import get_db_egov
from app.core.config import settings
from app.core.security import create_token_pair
from app.db.base import EgovBase
from app.models.eaurel.auth import UserAccess
from app.models.egov.user import EgovUser
from app.services.integrations import http_client

API = "/api/v1"
LHP = {
    "id": "l1",
    "nomor_lhp": "04/LHP/2026",
    "tanggal_lhp": "2026-05-02T00:00:00.000Z",
    "tanggal_diterima_lhp": "2026-05-05T00:00:00.000Z",
    "unit_kerja_nama": "Dinas Uji",
    "is_closed": False,
    "irban": {"id": "u1", "kode": "IRBAN_1", "nama": "Irban I"},
    "jenis_pemeriksaan": {"id": "j1", "nama": "Audit Kinerja"},
    "_count": {"temuans": 3, "surat_peringatans": 1},
}
SURAT = {
    "nomor_surat": "700/1/2026",
    "tanggal_terbit": "2026-06-01T00:00:00.000Z",
    "kode_verifikasi": "ABCD-1234",
    "penandatangan_nama": "Pejabat Uji",
    "penandatangan_nip": "123",
    "penandatangan_jabatan": "Inspektur",
    "pemohon": {"nama": "Pemohon Uji", "entitas": "Dinas Uji", "keperluan": "rahasia"},
}


def _jawab(request: httpx.Request) -> httpx.Response:
    path = request.url.path
    if path.endswith("/irban"):
        return httpx.Response(200, json=[{"id": "uuid-irban-1", "kode": "IRBAN_1"}])
    if path.endswith("/lhp"):
        return httpx.Response(200, json={"data": [LHP], "meta": {"total": 1}})
    if path.endswith("/verifikasi/ABCD-1234"):
        return httpx.Response(200, json={"success": True, "data": SURAT})
    return httpx.Response(404, json={"message": "tidak ada"})


@pytest.fixture
def layanan(monkeypatch: pytest.MonkeyPatch) -> list[httpx.Request]:
    requests: list[httpx.Request] = []

    def catat(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return _jawab(request)

    monkeypatch.setattr(settings, "sipatuh_api_url", "http://sipatuh.test/api/v1")
    monkeypatch.setattr(settings, "besti_api_url", "http://besti.test/api/v1")
    monkeypatch.setattr(settings, "sipatuh_api_key", "token-uji")
    klien: Callable[[], httpx.AsyncClient] = lambda: httpx.AsyncClient(  # noqa: E731
        transport=httpx.MockTransport(catat)
    )
    monkeypatch.setattr(http_client, "build_client", klien)
    return requests


@pytest.fixture
async def egov(client: AsyncClient) -> AsyncIterator[None]:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.run_sync(EgovBase.metadata.create_all)
    async with async_sessionmaker(engine, class_=AsyncSession)() as session:
        session.add(EgovUser(id=77, username="budi.uji", nama_nip="198001012005011001"))
        await session.commit()

        async def pakai() -> AsyncIterator[AsyncSession]:
            yield session

        client._transport.app.dependency_overrides[get_db_egov] = pakai  # type: ignore[attr-defined]
        yield
    await engine.dispose()


async def _login(client: AsyncClient, identifier: str) -> dict[str, str]:
    resp = await client.post(
        f"{API}/auth/login", json={"identifier": identifier, "password": "demo-password"}
    )
    assert resp.status_code == 200
    return {"X-CSRF-Token": resp.json()["data"]["csrf_token"]}


async def test_login_salah_ditolak_dan_logout_menghapus_sesi(client: AsyncClient) -> None:
    salah = await client.post(
        f"{API}/auth/login", json={"identifier": "administrator", "password": "x"}
    )
    # Tanpa EGOV, kata sandi tidak bisa dinilai salah
    assert salah.status_code == 503
    await _login(client, "irban1")
    me = (await client.get(f"{API}/auth/me")).json()["data"]
    assert me["jabatan"] == "Inspektur Pembantu Wilayah I"
    assert (await client.post(f"{API}/auth/refresh")).status_code == 200
    await client.post(f"{API}/auth/logout")
    assert (await client.get(f"{API}/auth/me")).status_code == 401


async def test_refresh_mengikuti_hak_akses_terkini(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    akses = UserAccess(egov_user_id="9", username="uji", role="auditor", irban_id="irban-2")
    db_session.add(akses)
    await db_session.commit()
    _, refresh = create_token_pair(
        {"sub": akses.id, "username": "uji", "role": "superadmin", "irban_id": None}
    )

    client.cookies.set("eaurel_refresh_token", refresh)
    user = (await client.post(f"{API}/auth/refresh")).json()["data"]["user"]
    assert (user["role"], user["irban_id"]) == ("auditor", "irban-2")

    akses.is_active = False
    await db_session.commit()
    client.cookies.clear()
    client.cookies.set("eaurel_refresh_token", refresh)
    assert (await client.post(f"{API}/auth/refresh")).status_code == 401


async def test_daftarkan_pengguna_egov(
    client: AsyncClient, db_session: AsyncSession, egov: None
) -> None:
    admin = UserAccess(egov_user_id="1", username="admin", role="superadmin")
    db_session.add(admin)
    await db_session.commit()
    access, _ = create_token_pair({"sub": admin.id, "username": "admin", "role": "superadmin"})
    client.cookies.set("eaurel_access_token", access)
    csrf = {"X-CSRF-Token": "uji"}
    tanpa_cookie = await client.post(
        f"{API}/administrasi/pengguna",
        json={"egov_user_id": "77", "role": "auditor", "irban_id": "irban-1"},
        headers=csrf,
    )
    assert tanpa_cookie.status_code == 403
    client.cookies.set("eaurel_csrf_token", "uji")
    cari = await client.get(f"{API}/administrasi/akun-egov", params={"q": "budi"})
    assert cari.json()["data"][0]["terdaftar"] is False

    data = {"egov_user_id": "77", "role": "admin_irban"}
    tanpa_wilayah = await client.post(f"{API}/administrasi/pengguna", json=data, headers=csrf)
    assert tanpa_wilayah.status_code == 422
    data["irban_id"] = "irban-1"
    baru = await client.post(f"{API}/administrasi/pengguna", json=data, headers=csrf)
    assert baru.status_code == 201
    ganda = await client.post(f"{API}/administrasi/pengguna", json=data, headers=csrf)
    assert ganda.status_code == 409

    ubah = await client.put(
        f"{API}/administrasi/pengguna/{baru.json()['data']['id']}",
        json={"role": "bupati", "irban_id": "irban-1", "is_active": False},
        headers=csrf,
    )
    assert ubah.json()["data"]["irban_id"] is None
    assert ubah.json()["data"]["is_active"] is False

    # Hak akses yang dicabut berhenti saat itu juga walau tokennya belum habis
    admin.is_active = False
    await db_session.commit()
    dicabut = await client.get(f"{API}/administrasi/akun-egov", params={"q": "budi"})
    assert dicabut.status_code == 401


async def test_administrasi_hanya_superadmin(client: AsyncClient) -> None:
    await _login(client, "irban1")
    assert (await client.get(f"{API}/administrasi/pengguna")).status_code == 403


async def test_pencarian_egov_tanpa_database(client: AsyncClient) -> None:
    await _login(client, "inspektur")
    resp = await client.get(f"{API}/administrasi/akun-egov", params={"q": "budi"})
    assert resp.status_code == 503


async def test_daftar_lhp_mengikuti_wilayah(
    client: AsyncClient, layanan: list[httpx.Request]
) -> None:
    assert (await client.get(f"{API}/sipatuh/lhp")).status_code == 401
    await _login(client, "irban1")
    data = (await client.get(f"{API}/sipatuh/lhp?tahun=2026")).json()["data"]
    assert data["data"]["items"][0]["jumlah_temuan"] == 3
    assert layanan[-1].url.params["irban_id"] == "uuid-irban-1"


async def test_verifikasi_skbt_publik(client: AsyncClient, layanan: list[httpx.Request]) -> None:
    asli = await client.get(f"{API}/publik/skbt/verifikasi/ABCD-1234")
    assert asli.json()["data"]["status"] == "terhubung"
    assert "rahasia" not in asli.text
    assert "penandatangan_nip" not in asli.text

    palsu = await client.get(f"{API}/publik/skbt/verifikasi/ZZZZ-0000")
    assert palsu.json()["data"] == {
        "status": "tidak_ditemukan",
        "pesan": "Data tidak ditemukan di Besti-Konsel.",
        "data": None,
    }
    jumlah = len(layanan)
    assert (await client.get(f"{API}/publik/skbt/verifikasi/a%3Fb=1x")).status_code == 422
    assert len(layanan) == jumlah
