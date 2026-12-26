from collections.abc import AsyncIterator

from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from app.api.deps import get_db_simpeg
from app.core.config import settings
from app.models.simpeg.biodata import (
    SimpegBiodata,
    SimpegGolongan,
    SimpegJabatan,
    SimpegUnitKerja,
)
from tests.integration.test_desa_pencegahan import API, _login


async def test_pegawai_dari_simpeg(client: AsyncClient) -> None:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.run_sync(SimpegBiodata.metadata.create_all)

    async def simpeg() -> AsyncIterator[AsyncSession]:
        async with AsyncSession(engine) as sesi:
            yield sesi

    def orang(nip: str, gol: str, jabatan: str, status: int, unit: str = "u1") -> SimpegBiodata:
        return SimpegBiodata(
            id=nip,
            nip=nip,
            nama=nip,
            gol=gol,
            jabatan=jabatan,
            unit_kerja=unit,
            KEDUDUKAN_HUKUM_ID=status,
        )

    async with AsyncSession(engine) as sesi:
        sesi.add_all(
            [
                SimpegUnitKerja(id="u1", instansi=settings.simpeg_instansi_id),
                SimpegUnitKerja(id="u2", instansi="lain"),
                SimpegJabatan(_id="j1", jabatan="AUDITOR MUDA / IRBAN INVESTIGASI"),
                SimpegJabatan(_id="j2", jabatan="PPUPD PERTAMA/IRBAN IV"),
                SimpegGolongan(jns_golongan_id=22, pangkat="Penata Muda", gol="III", ruang="a"),
                orang("1", "22", "j1", 1),
                orang("2", "III/a", "j2", 0),
                orang("3", "", "j2", 9),
                orang("4", "", "j2", 1, unit="u2"),
            ]
        )
        await sesi.commit()

    await _login(client, "inspektur")
    client._transport.app.dependency_overrides[get_db_simpeg] = simpeg  # type: ignore[attr-defined]
    try:
        resp = await client.get(f"{API}/administrasi/pegawai")
        assert resp.status_code == 200, resp.text
        data = resp.json()["data"]
    finally:
        await engine.dispose()
    # Pegawai berstatus nonaktif dan pegawai instansi lain tidak ikut
    assert [(p["nip"], p["pangkat"], p["irban_id"], p["kelompok"]) for p in data] == [
        ("1", "Penata Muda (III/a)", "irban-5", "Auditor"),
        ("2", "Penata Muda (III/a)", "irban-4", "PPUPD"),
    ]
    assert [p["status_lengkap"] for p in data] == [True, False]
