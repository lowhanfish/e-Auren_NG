from collections.abc import Callable
from datetime import date

import httpx
import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.eaurel.operational import PkptRealisasi
from app.services.integrations import http_client

METRICS = {
    "total_lhp": 4,
    "lhp_open": 3,
    "lhp_closed": 1,
    "total_temuan": 9,
    "total_rekomendasi": 10,
    "rekomendasi_selesai": 6,
    "rekomendasi_belum_selesai": 4,
    "persentase_selesai": 60,
    "total_nilai_temuan": 1000,
    "total_nilai_rekomendasi": 900,
    "total_nilai_setor": 300,
    "sisa_nilai_rekomendasi": 600,
    "persentase_keuangan_selesai": 33.33,
}
SIPATUH_SUMMARY = {
    "tahun": 2026,
    "filter_applied": {},
    "metrics": METRICS,
    "status_breakdown": [{"status_id": "s1", "nama": "Sesuai", "kategori": "SELESAI", "count": 6}],
    "opd_breakdown": [],
}
BESTI_STATS = {
    "surat_terbit": 0,
    "entitas_terpantau": 12,
    "temuan_tuntas": 3,
    "total_permohonan": 5,
    "rata_rata_sla_jam": 24,
}


def _ok(request: httpx.Request) -> httpx.Response:
    if request.url.path.endswith("/irban"):
        return httpx.Response(200, json=[{"id": "uuid-irban-1", "kode": "IRBAN_1"}])
    if request.url.path.endswith("/reports/summary"):
        return httpx.Response(200, json=SIPATUH_SUMMARY)
    return httpx.Response(200, json={"success": True, "data": BESTI_STATS})


@pytest.fixture
def layanan(monkeypatch: pytest.MonkeyPatch) -> Callable[..., list[httpx.Request]]:
    def pasang(handler=_ok, token: str = "token-uji") -> list[httpx.Request]:
        requests: list[httpx.Request] = []

        def catat(request: httpx.Request) -> httpx.Response:
            requests.append(request)
            return handler(request)

        monkeypatch.setattr(settings, "sipatuh_api_url", "http://sipatuh.test/api/v1")
        monkeypatch.setattr(settings, "besti_api_url", "http://besti.test/api/v1")
        monkeypatch.setattr(settings, "sipatuh_api_key", token)
        monkeypatch.setattr(
            http_client,
            "build_client",
            lambda: httpx.AsyncClient(transport=httpx.MockTransport(catat)),
        )
        return requests

    return pasang


async def _login(client: AsyncClient, identifier: str) -> dict[str, str]:
    resp = await client.post(
        "/api/v1/auth/login", json={"identifier": identifier, "password": "demo-password"}
    )
    assert resp.status_code == 200
    return {"X-CSRF-Token": resp.json()["data"]["csrf_token"]}


async def test_ringkasan_wajib_login(client: AsyncClient) -> None:
    for path in ("dashboard", "laporan-berkala", "analisis-temuan"):
        assert (await client.get(f"/api/v1/{path}/summary")).status_code == 401


async def test_dashboard_menggabungkan_data_lokal_dan_integrasi(
    client: AsyncClient, layanan
) -> None:
    requests = layanan()
    headers = await _login(client, "inspektur")
    for nomor, periode, realisasi in (("SPJ-1", "2026-01", 50), ("SPJ-2", "2026-04", 80)):
        resp = await client.post(
            "/api/v1/pengawasan-spj",
            headers=headers,
            json={
                "periode_bulan": periode,
                "opd_nama": "Dinas Contoh",
                "nomor_spj": nomor,
                "nilai_pagu": 100,
                "nilai_realisasi": realisasi,
            },
        )
        assert resp.status_code == 201

    data = (await client.get("/api/v1/dashboard/summary?tahun=2026")).json()["data"]
    assert [p["persen"] for p in data["penyerapan_spj"]] == [50, 80]
    assert data["pkpt"]["total"] == 0
    assert data["sipatuh"]["status"] == "terhubung"
    assert data["sipatuh"]["data"]["metrics"]["persentase_selesai"] == 60
    # Nilai bawaan Besti-Konsel tidak ditampilkan sebagai hasil ukur
    assert data["besti"]["data"]["rata_rata_sla_jam"] is None

    laporan = (await client.get("/api/v1/laporan-berkala/summary?tahun=2026")).json()["data"]
    assert [t["spj"] for t in laporan["triwulan"]] == [1, 1, 0, 0]

    assert {r.method for r in requests} == {"GET"}
    for r in requests:
        # Kunci SIPATUH tidak boleh bocor ke layanan lain
        assert ("x-api-key" in r.headers) == (r.url.host == "sipatuh.test")


async def test_admin_irban_hanya_menarik_wilayahnya(client: AsyncClient, layanan) -> None:
    requests = layanan()
    await _login(client, "irban1")
    resp = await client.get("/api/v1/analisis-temuan/summary?tahun=2026")
    assert resp.json()["data"]["sipatuh"]["status"] == "terhubung"
    assert requests[-1].url.params["irban_id"] == "uuid-irban-1"


async def test_irban_tak_dikenal_tidak_jatuh_ke_data_lintas_irban(
    client: AsyncClient, layanan
) -> None:
    requests = layanan(lambda _: httpx.Response(200, json=[]))
    await _login(client, "irban1")
    data = (await client.get("/api/v1/analisis-temuan/summary")).json()["data"]
    assert data["sipatuh"]["data"] is None
    assert not any(r.url.path.endswith("/reports/summary") for r in requests)


def _putus(request: httpx.Request) -> httpx.Response:
    raise httpx.ConnectError("mati", request=request)


@pytest.mark.parametrize(
    ("handler", "token", "status"),
    [
        (_ok, "", "belum_dikonfigurasi"),
        (_putus, "token-uji", "tidak_terjangkau"),
        (lambda _: httpx.Response(401, json={}), "token-uji", "ditolak"),
        (lambda _: httpx.Response(500, text="x"), "token-uji", "respons_tidak_valid"),
        (lambda _: httpx.Response(200, json={"tahun": 2026}), "token-uji", "respons_tidak_valid"),
        (lambda _: httpx.Response(200, text="<html>"), "token-uji", "respons_tidak_valid"),
    ],
)
async def test_sumber_gagal_tetap_200(
    client: AsyncClient, layanan, handler, token: str, status: str
) -> None:
    layanan(handler, token)
    await _login(client, "inspektur")
    resp = await client.get("/api/v1/dashboard/summary")
    assert resp.status_code == 200
    assert resp.json()["data"]["sipatuh"] | {"pesan": ""} == {
        "status": status,
        "pesan": "",
        "data": None,
    }


async def test_tren_realisasi_pkpt(client: AsyncClient, db_session: AsyncSession, layanan) -> None:
    layanan()
    headers = await _login(client, "inspektur")
    tahun = date.today().year - 1
    isi = {
        "tahun": tahun,
        "jenis": "Reviu",
        "objek": "OPD",
        "jadwal": "Jan",
        "pelaksana": "Irban I",
    }
    ids = []
    for nama in ("Reviu satu", "Reviu dua"):
        resp = await client.post("/api/v1/pkpt", headers=headers, json=isi | {"kegiatan": nama})
        ids.append(resp.json()["data"]["id"])

    # Pencatatan otomatis: sekali saat dibuat, lalu perubahan di hari yang sama menimpa
    for nilai in (30, 30, 40):
        await client.put(f"/api/v1/pkpt/{ids[0]}", headers=headers, json={"realisasi": nilai})
    riwayat = (await db_session.execute(select(PkptRealisasi))).scalars().all()
    assert sorted(r.realisasi for r in riwayat) == [0, 40]

    for r in riwayat:
        await db_session.delete(r)
    for i, bulan, nilai in ((0, 2, 20), (0, 3, 60), (1, 3, 100)):
        db_session.add(
            PkptRealisasi(pkpt_id=ids[i], tanggal=date(tahun, bulan, 5), realisasi=nilai)
        )
    await db_session.commit()

    async def tren() -> list[dict]:
        resp = await client.get(f"/api/v1/dashboard/summary?tahun={tahun}")
        return resp.json()["data"]["tren_pkpt"]

    hasil = await tren()
    assert [t["bulan"] for t in hasil] == list(range(2, 13))
    assert [t["persen"] for t in hasil[:3]] == [10, 80, 80]

    await client.delete(f"/api/v1/pkpt/{ids[0]}", headers=headers)
    assert [t["persen"] for t in (await tren())[:2]] == [100, 100]


async def test_status_laporan_triwulan(client: AsyncClient, layanan) -> None:
    layanan()
    headers = await _login(client, "inspektur")
    tahun = date.today().year - 1
    url = f"/api/v1/laporan-berkala/{tahun}/1/status"

    async def spj(nomor: str) -> None:
        resp = await client.post(
            "/api/v1/pengawasan-spj",
            headers=headers,
            json={
                "periode_bulan": f"{tahun}-01",
                "opd_nama": "Dinas Contoh",
                "nomor_spj": nomor,
                "nilai_pagu": 100,
                "nilai_realisasi": 50,
                "irban_id": "irban-1",
            },
        )
        assert resp.status_code == 201

    async def laporan() -> dict:
        resp = await client.get(f"/api/v1/laporan-berkala/summary?tahun={tahun}")
        return resp.json()["data"]["triwulan"][0]

    async def ubah(status: str) -> int:
        return (await client.put(url, headers=headers, json={"status": status})).status_code

    await spj("SPJ-1")
    assert (await laporan())["status"] == "Draf"
    assert await ubah("Disampaikan") == 409
    assert await ubah("Siap Kirim") == 200
    assert await ubah("Disampaikan") == 200

    # Angka yang sudah disampaikan tidak ikut berubah
    await spj("SPJ-2")
    kini = await laporan()
    assert (kini["spj"], kini["berubah"], kini["status"]) == (1, True, "Disampaikan")
    assert kini["disampaikan_oleh"] and kini["disampaikan_pada"]

    assert await ubah("Draf") == 200
    kini = await laporan()
    assert (kini["spj"], kini["berubah"], kini["disampaikan_pada"]) == (2, False, None)

    depan = f"/api/v1/laporan-berkala/{date.today().year + 1}/1/status"
    resp = await client.put(depan, headers=headers, json={"status": "Siap Kirim"})
    assert resp.status_code == 409

    headers = await _login(client, "irban1")
    assert await ubah("Siap Kirim") == 403
