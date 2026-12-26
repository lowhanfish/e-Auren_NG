from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from tests.integration.test_desa_pencegahan import API, _login

KUNCI = {"X-Internal-API-Key": settings.internal_api_key}
KEBUTUHAN = {
    "tahun": 2026,
    "kategori": "Pelatihan",
    "uraian": "Diklat auditor",
    "jumlah": 3,
    "satuan": "orang",
    "harga_satuan": 2_000_000,
}


async def test_kebutuhan_diputuskan_administrator_utama(client: AsyncClient) -> None:
    url = f"{API}/perencanaan-kebutuhan"
    csrf = await _login(client, "irban1")
    buat = await client.post(url, json={**KEBUTUHAN, "status": "Disetujui"}, headers=csrf)
    item = buat.json()["data"]
    assert (item["status"], item["irban_id"], item["total"]) == ("Diusulkan", "irban-1", 6_000_000)
    asing = await client.post(url, json={**KEBUTUHAN, "pkpt_id": "tidak-ada"}, headers=csrf)
    assert asing.status_code == 404

    alamat = f"{url}/{item['id']}"
    csrf = await _login(client, "inspektur")
    setuju = {**KEBUTUHAN, "irban_id": "irban-1", "status": "Disetujui"}
    assert (await client.put(alamat, json=setuju, headers=csrf)).json()["data"][
        "status"
    ] == "Disetujui"

    csrf = await _login(client, "irban1")
    assert (await client.put(alamat, json=KEBUTUHAN, headers=csrf)).status_code == 403
    assert (await client.delete(alamat, headers=csrf)).status_code == 403
    csrf = await _login(client, "auditor")
    assert (await client.post(url, json=KEBUTUHAN, headers=csrf)).status_code == 403


async def test_riwayat_mencatat_pelaku_dan_perubahan(client: AsyncClient) -> None:
    url = f"{API}/perencanaan-kebutuhan"
    csrf = await _login(client, "irban1")
    item = (await client.post(url, json=KEBUTUHAN, headers=csrf)).json()["data"]
    ubah = {**KEBUTUHAN, "jumlah": 5}
    assert (await client.put(f"{url}/{item['id']}", json=ubah, headers=csrf)).status_code == 200
    # Disimpan ulang tanpa perubahan tidak menambah riwayat
    await client.put(f"{url}/{item['id']}", json=ubah, headers=csrf)
    assert (await client.delete(f"{url}/{item['id']}", headers=csrf)).status_code == 200
    assert (await client.get(f"{API}/administrasi/riwayat")).status_code == 403

    await _login(client, "inspektur")
    hasil = (await client.get(f"{API}/administrasi/riwayat")).json()
    assert [r["aksi"] for r in hasil["data"]] == ["Hapus", "Ubah", "Tambah"]
    assert {r["username"] for r in hasil["data"]} == {"irban1"}
    assert hasil["data"][1]["perubahan"] == {"jumlah": [3, 5]}
    assert hasil["data"][0]["objek_nama"] == "Diklat auditor"


async def test_surat_tugas_untuk_sipatuh(client: AsyncClient, db_session: AsyncSession) -> None:
    csrf = await _login(client, "inspektur")
    pkpt = await client.post(
        f"{API}/pkpt",
        json={
            "kegiatan": "Audit kinerja",
            "jenis": "Audit Kinerja",
            "objek": "10 OPD",
            "jadwal": "Mei",
            "pelaksana": "Irban I",
        },
        headers=csrf,
    )
    st = {
        "nomor_st": "ST/1",
        "pkpt_id": pkpt.json()["data"]["id"],
        "judul_penugasan": "Audit",
        "objek_pemeriksaan": "OPD",
        "irban_id": "irban-1",
        "tanggal_st": "2026-05-01",
        "tanggal_mulai": "2026-05-02",
        "tanggal_selesai": "2026-05-09",
        "ketua_tim": "Ketua",
        "susunan_tim": ["Anggota"],
    }
    dibuat = (await client.post(f"{API}/agenda-st", json=st, headers=csrf)).json()["data"]
    daftar = f"{API}/internal/surat-tugas"
    assert (await client.get(daftar)).status_code == 401
    hasil = (await client.get(daftar, headers=KUNCI)).json()["data"]
    assert (hasil[0]["pkpt"]["kegiatan"], hasil[0]["susunan_tim"]) == ("Audit kinerja", ["Anggota"])
    lain = await client.get(daftar, params={"irban_id": "irban-2"}, headers=KUNCI)
    assert lain.json()["data"] == []
    lintas = {**st, "nomor_st": "ST/2", "irban_id": None}
    assert (await client.post(f"{API}/agenda-st", json=lintas, headers=csrf)).status_code == 201
    lain = await client.get(daftar, params={"irban_id": "irban-2"}, headers=KUNCI)
    assert [d["nomor_st"] for d in lain.json()["data"]] == ["ST/2"]
    satu = await client.get(f"{daftar}/{dibuat['id']}", headers=KUNCI)
    assert satu.json()["data"]["nomor_st"] == "ST/1"
    assert (await client.get(f"{daftar}/x", headers=KUNCI)).status_code == 404

    # Admin Irban tidak mengelola PKPT lintas Irban, tetapi boleh merujuknya
    await _login(client, "irban1")
    assert (await client.get(f"{API}/pkpt")).json()["total"] == 0
    rujukan = await client.get(f"{API}/pkpt", params={"dengan_bersama": True})
    assert rujukan.json()["total"] == 1


async def test_tanggal_periode_dan_wilayah_dijaga(client: AsyncClient) -> None:
    csrf = await _login(client, "inspektur")
    st = {
        "nomor_st": "ST/JAGA/1",
        "judul_penugasan": "Audit uji",
        "objek_pemeriksaan": "OPD",
        "tanggal_st": "2026-10-01",
        "tanggal_mulai": "2026-10-10",
        "tanggal_selesai": "2026-10-12",
        "ketua_tim": "Tim A",
    }
    url = f"{API}/agenda-st"
    for salah in ({"tanggal_selesai": "2026-10-03"}, {"irban_id": "irban-99"}):
        assert (await client.post(url, json={**st, **salah}, headers=csrf)).status_code == 422
    item = (await client.post(url, json=st, headers=csrf)).json()["data"]
    mundur = {"tanggal_selesai": "2026-10-01"}
    assert (await client.put(f"{url}/{item['id']}", json=mundur, headers=csrf)).status_code == 422

    spj = {"opd_nama": "Dinas Uji", "nomor_spj": "SPJ/JAGA/1", "periode_bulan": "2026-13"}
    assert (await client.post(f"{API}/pengawasan-spj", json=spj, headers=csrf)).status_code == 422


async def test_hapus_pkpt_melepas_rujukannya(client: AsyncClient) -> None:
    csrf = await _login(client, "inspektur")
    pkpt = {
        "tahun": 2026,
        "kegiatan": "Audit uji",
        "jenis": "Audit Kinerja",
        "objek": "OPD",
        "jadwal": "Januari",
        "pelaksana": "Irban I",
    }
    buat = await client.post(f"{API}/pkpt", json=pkpt, headers=csrf)
    pkpt_id = buat.json()["data"]["id"]
    url = f"{API}/perencanaan-kebutuhan"
    usulan = {**KEBUTUHAN, "pkpt_id": pkpt_id}
    item = (await client.post(url, json=usulan, headers=csrf)).json()["data"]
    assert (await client.delete(f"{API}/pkpt/{pkpt_id}", headers=csrf)).status_code == 200
    sisa = (await client.get(url, params={"tahun": 2026})).json()["data"]
    assert [(k["id"], k["pkpt_id"]) for k in sisa] == [(item["id"], None)]
