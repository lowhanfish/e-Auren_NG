from collections.abc import Callable

import httpx
import pytest
from httpx import AsyncClient

from app.core.config import settings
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
        monkeypatch.setattr(settings, "sipatuh_service_token", token)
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
        # Token SIPATUH tidak boleh bocor ke layanan lain
        assert ("authorization" in r.headers) == (r.url.host == "sipatuh.test")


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
