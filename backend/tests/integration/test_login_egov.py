"""Login akun pegawai: EGOV untuk kredensial, SIMPEG untuk profil, e-Aurel untuk peran."""

from collections.abc import AsyncIterator

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.api.deps import get_db_egov, get_db_simpeg
from app.core.security import hash_password
from app.db.base import EgovBase, SimpegBase
from app.models.eaurel.auth import UserAccess
from app.models.egov.user import EgovUser
from app.models.simpeg.biodata import SimpegBiodata, SimpegJabatan

LOGIN = "/api/v1/auth/login"
NIP = "198001012005011001"


@pytest.fixture
async def pegawai(client: AsyncClient) -> AsyncIterator[AsyncSession]:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.run_sync(EgovBase.metadata.create_all)
        await conn.run_sync(SimpegBase.metadata.create_all)
    async with async_sessionmaker(bind=engine, expire_on_commit=False)() as db:
        db.add_all(
            [
                EgovUser(
                    id="aaa", username="akun_lain", nama_nip=NIP, password=hash_password("lain")
                ),
                EgovUser(
                    id="abc123xyz", username="pegawai", nama_nip=NIP, password=hash_password("uji")
                ),
                EgovUser(id="adm", username="admin_uji", password=hash_password("admin")),
                SimpegJabatan(_id="j1", jabatan="Auditor Muda"),
                SimpegBiodata(id="a", nip=NIP, nama="LAMA", KEDUDUKAN_HUKUM_ID=9),
                SimpegBiodata(
                    id="b",
                    nip=NIP,
                    nama="BUDI",
                    gelar_belakang="S.E.",
                    jabatan="j1",
                    KEDUDUKAN_HUKUM_ID=1,
                ),
            ]
        )
        await db.commit()

        async def override() -> AsyncIterator[AsyncSession]:
            yield db

        overrides = client._transport.app.dependency_overrides  # type: ignore[attr-defined]
        overrides[get_db_egov] = override
        overrides[get_db_simpeg] = override
        yield db
    await engine.dispose()


async def test_alur_login_pegawai(
    client: AsyncClient, db_session: AsyncSession, pegawai: AsyncSession
) -> None:
    async def login(identifier: str, password: str):
        return await client.post(LOGIN, json={"identifier": identifier, "password": password})

    assert (await login("pegawai", "salah")).status_code == 401
    assert (await login("tidak-ada", "uji")).status_code == 401
    belum = await login("pegawai", "uji")
    assert belum.status_code == 403
    assert "belum diberi hak akses" in belum.json()["message"]

    # Akun demo tertutup begitu EGOV terhubung, dan admin pun harus punya hak akses
    assert (await login("inspektur", "x")).status_code == 401
    db_session.add(UserAccess(egov_user_id="adm", username="lama", role="superadmin"))
    await db_session.commit()
    admin = await login("admin_uji", "admin")
    daftar = await client.post(
        "/api/v1/administrasi/pengguna",
        json={"egov_user_id": "abc123xyz", "role": "auditor", "irban_id": "irban-1"},
        headers={"X-CSRF-Token": admin.json()["data"]["csrf_token"]},
    )
    assert daftar.status_code == 201

    for identifier in ("pegawai", NIP):
        user = (await login(identifier, " uji ")).json()["data"]["user"]
        assert (user["nama"], user["jabatan"]) == ("BUDI, S.E.", "Auditor Muda")
        assert (user["role"], user["irban_id"]) == ("auditor", "irban-1")

    # Username dan sandi diganti di EGOV: hak akses tetap, tanpa mengubah apa pun di e-Aurel
    akun = await pegawai.get(EgovUser, "abc123xyz")
    assert akun is not None
    akun.username, akun.password = "nama_baru", hash_password("sandi-baru")
    await pegawai.commit()
    sesi = (await client.post("/api/v1/auth/refresh")).json()["data"]["user"]
    assert (sesi["username"], sesi["role"]) == ("nama_baru", "auditor")
    assert (await login("pegawai", "uji")).status_code == 401
    assert (await login("nama_baru", "uji")).status_code == 401
    baru = await login("nama_baru", "sandi-baru")
    assert baru.json()["data"]["user"]["role"] == "auditor"
    await login("admin_uji", "admin")
    daftar_akun = (await client.get("/api/v1/administrasi/pengguna")).json()["data"]
    assert [a["username"] for a in daftar_akun] == ["admin_uji", "nama_baru"]

    akses = await db_session.get(UserAccess, daftar.json()["data"]["id"])
    assert akses is not None
    akses.is_active = False
    await db_session.commit()
    assert "dinonaktifkan" in (await login("nama_baru", "sandi-baru")).json()["message"]


async def test_administrator_modul_hanya_mengatur_pengguna_biasa(
    client: AsyncClient, db_session: AsyncSession, pegawai: AsyncSession
) -> None:
    modul = UserAccess(egov_user_id="adm", username="admin_uji", role="admin_modul")
    utama = UserAccess(egov_user_id="utama", username="utama", role="superadmin")
    db_session.add_all([modul, utama])
    await db_session.commit()
    masuk = await client.post(LOGIN, json={"identifier": "admin_uji", "password": "admin"})
    csrf = {"X-CSRF-Token": masuk.json()["data"]["csrf_token"]}
    url = "/api/v1/administrasi/pengguna"

    for peran in ("superadmin", "admin_modul"):
        data = {"egov_user_id": "abc123xyz", "role": peran}
        assert (await client.post(url, json=data, headers=csrf)).status_code == 403
    data = {"egov_user_id": "abc123xyz", "role": "auditor", "irban_id": "irban-1"}
    baru = await client.post(url, json=data, headers=csrf)
    assert baru.status_code == 201

    # Tidak bisa menaikkan pengguna, menyentuh administrator utama, atau menaikkan diri sendiri
    for sasaran in (baru.json()["data"]["id"], utama.id, modul.id):
        ubah = {"role": "superadmin", "is_active": True}
        assert (await client.put(f"{url}/{sasaran}", json=ubah, headers=csrf)).status_code == 403
    ubah = {"role": "bupati", "is_active": False}
    assert (await client.put(f"{url}/{utama.id}", json=ubah, headers=csrf)).status_code == 403

    # Hanya mengurus pengguna, bukan data pengawasan
    assert (await client.get("/api/v1/pkpt")).status_code == 403
