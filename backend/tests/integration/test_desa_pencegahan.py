from httpx import AsyncClient

API = "/api/v1"


async def _login(client: AsyncClient, identifier: str) -> dict[str, str]:
    resp = await client.post(
        f"{API}/auth/login", json={"identifier": identifier, "password": "demo-password"}
    )
    assert resp.status_code == 200
    return {"X-CSRF-Token": resp.json()["data"]["csrf_token"]}


async def test_simpel_desa(client: AsyncClient) -> None:
    url = f"{API}/simpel-desa"
    csrf = await _login(client, "inspektur")
    dasar = {"tahun": 2026, "kecamatan": "Laeya", "irban_id": "irban-1"}

    async def tambah(**isi: object) -> dict:
        resp = await client.post(url, json={**dasar, **isi}, headers=csrf)
        assert resp.status_code == 201
        return resp.json()["data"]

    # Realisasi di atas pagu dihitung sebagai satu tanda risiko
    sedang = await tambah(desa="Uji A", pagu_add=10, realisasi=11, spj_terlambat=True)
    assert (sedang["skor_risiko"], sedang["risiko"]) == (2, "Sedang")
    tanda = ("spj_terlambat", "temuan_berulang", "tindak_lanjut_tertunggak", "ada_pengaduan")
    tinggi = await tambah(desa="Uji B", irban_id="irban-2", **dict.fromkeys(tanda, True))
    assert tinggi["risiko"] == "Tinggi"

    ganda = await client.post(url, json={**dasar, "desa": " Uji A "}, headers=csrf)
    assert ganda.status_code == 409
    asing = await client.post(url, json={**dasar, "desa": "X1", "kecamatan": "X"}, headers=csrf)
    assert asing.status_code == 422
    daftar = (await client.get(url, params={"tahun": 2026})).json()["data"]
    assert [d["desa"] for d in daftar] == ["Uji B", "Uji A"]

    # Admin Irban I hanya menjangkau wilayahnya
    csrf = await _login(client, "irban1")
    daftar = (await client.get(url, params={"tahun": 2026})).json()["data"]
    assert [d["desa"] for d in daftar] == ["Uji A"]
    luar = f"{url}/{tinggi['id']}"
    assert (await client.put(luar, json={**dasar, "desa": "Y1"}, headers=csrf)).status_code == 404
    assert (await client.delete(luar, headers=csrf)).status_code == 404
    pindah = {**dasar, "desa": "Uji A", "irban_id": "irban-3", "status_pengawasan": "Selesai"}
    ubah = await client.put(f"{url}/{sedang['id']}", json=pindah, headers=csrf)
    assert (ubah.json()["data"]["irban_id"], ubah.json()["data"]["risiko"]) == ("irban-1", "Rendah")
    assert (await client.delete(f"{url}/{sedang['id']}", headers=csrf)).status_code == 200

    await _login(client, "bupati")
    assert (await client.get(url, params={"tahun": 2026})).status_code == 403


async def test_pencegahan(client: AsyncClient) -> None:
    url = f"{API}/pencegahan"
    csrf = await _login(client, "auditor")
    isi = {"tahun": 2026, "program": "MCSP", "kegiatan": "Uji", "penanggung_jawab": "Tim Uji"}
    buat = await client.post(url, json=isi, headers=csrf)
    assert buat.status_code == 201
    alamat = f"{url}/{buat.json()['data']['id']}"
    selesai = await client.put(alamat, json={**isi, "status": "Selesai"}, headers=csrf)
    assert selesai.json()["data"]["capaian"] == 100
    for salah in ({"tautan_bukti": "javascript:alert(1)"}, {"program": "X"}, {"capaian": 101}):
        assert (await client.post(url, json={**isi, **salah}, headers=csrf)).status_code == 422
    assert (await client.get(url, params={"tahun": 2025})).json()["total"] == 0
    assert (await client.get(url, params={"tahun": 2026})).json()["total"] == 1

    # Auditor boleh mengisi, tetapi menghapus hanya untuk pengelola
    assert (await client.delete(alamat, headers=csrf)).status_code == 403
    csrf = await _login(client, "inspektur")
    assert (await client.delete(alamat)).status_code == 403
    assert (await client.delete(alamat, headers=csrf)).status_code == 200


async def test_admin_irban_tidak_mengubah_wilayah_lain(client: AsyncClient) -> None:
    csrf = await _login(client, "inspektur")
    isi = {
        "/pkpt": {
            "tahun": 2026,
            "kegiatan": "Audit Uji",
            "jenis": "Audit Kinerja",
            "objek": "OPD Uji",
            "jadwal": "Jan",
            "pelaksana": "Irban 2",
        },
        "/agenda-st": {
            "nomor_st": "ST/UJI/1",
            "judul_penugasan": "Penugasan Uji",
            "objek_pemeriksaan": "OPD Uji",
            "tanggal_st": "2026-01-01",
            "tanggal_mulai": "2026-01-02",
            "tanggal_selesai": "2026-01-03",
            "ketua_tim": "Ketua Uji",
        },
        "/pengawasan-spj": {
            "periode_bulan": "2026-01",
            "opd_nama": "OPD Uji",
            "nomor_spj": "SPJ/UJI/1",
        },
    }
    alamat = {}
    for path, data in isi.items():
        resp = await client.post(API + path, json={**data, "irban_id": "irban-2"}, headers=csrf)
        assert resp.status_code == 201, resp.text
        alamat[path] = f"{API}{path}/{resp.json()['data']['id']}"

    csrf = await _login(client, "irban1")
    for path, url in alamat.items():
        assert (await client.put(url, json={}, headers=csrf)).status_code == 404
        if path != "/pengawasan-spj":
            assert (await client.delete(url, headers=csrf)).status_code == 404
    assert (await client.get(alamat["/pkpt"])).status_code == 404
    baru = {**isi["/pkpt"], "irban_id": "irban-2"}
    resp = await client.post(f"{API}/pkpt", json=baru, headers=csrf)
    assert resp.json()["data"]["irban_id"] == "irban-1"
