from httpx import AsyncClient

from app.core.config import settings


async def test_health_check(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["data"]["service"] == settings.app_name


async def test_login_pkpt_crud_and_internal_feed(client: AsyncClient) -> None:
    # 1. Login via demo SSO account (development mode)
    login_resp = await client.post(
        "/api/v1/auth/login",
        json={"identifier": "inspektur", "password": "demo-password"},
    )
    assert login_resp.status_code == 200
    csrf_token = login_resp.json()["data"]["csrf_token"]
    assert csrf_token
    headers = {"X-CSRF-Token": csrf_token}

    # 2. Verify /auth/me
    me_resp = await client.get("/api/v1/auth/me")
    assert me_resp.status_code == 200
    assert me_resp.json()["data"]["role"] == "superadmin"

    # 3. Create PKPT item
    create_resp = await client.post(
        "/api/v1/pkpt",
        headers=headers,
        json={
            "tahun": 2026,
            "kegiatan": "Audit kinerja Dinas Kesehatan",
            "jenis": "Audit Kinerja",
            "objek": "Dinas Kesehatan",
            "jadwal": "Mei–Jun",
            "hariOrang": 120,
            "anggaran": 75000000,
            "pelaksana": "Irban 1",
            "risiko": "Tinggi",
            "realisasi": 25,
            "status": "Berjalan",
        },
    )
    assert create_resp.status_code == 201
    pkpt_id = create_resp.json()["data"]["id"]
    assert create_resp.json()["data"]["hariOrang"] == 120

    # 4. Internal read-only endpoint rejects invalid key
    bad_internal = await client.get("/api/v1/internal/pkpt")
    assert bad_internal.status_code == 401

    # 5. Internal read-only endpoint succeeds with valid key
    ok_internal = await client.get(
        "/api/v1/internal/pkpt?tahun=2026",
        headers={"X-Internal-API-Key": settings.internal_api_key},
    )
    assert ok_internal.status_code == 200
    assert ok_internal.json()["total"] == 1

    # 6. Audit AI Hybrid (Rule Engine + fallback when GEMINI_API_KEY empty)
    ai_resp = await client.post(
        "/api/v1/audit-ai/analyze",
        headers=headers,
        json={
            "judul_dokumen": "SPJ Triwulan II Dinas Contoh",
            "teks_dokumen": "Ringkasan SPJ kegiatan belanja barang dan jasa triwulan II 2026.",
            "nilai_pagu": 50000000,
            "nilai_realisasi": 55000000,
            "jumlah_kwitansi": 0,
            "lampiran_wajib": ["SPJ"],
        },
    )
    assert ai_resp.status_code == 201
    ai_data = ai_resp.json()["data"]
    assert ai_data["status_reviu"] == "DRAFT_AI"
    assert ai_data["indikasi_risiko"] == "tinggi"

    # 7. Delete PKPT item
    del_resp = await client.delete(f"/api/v1/pkpt/{pkpt_id}", headers=headers)
    assert del_resp.status_code == 200
