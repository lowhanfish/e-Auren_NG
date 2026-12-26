# Arsitektur & Blueprint Sistem **e-Aurel (e-Auren_NG)**

> **Inspektorat Daerah Kabupaten Konawe Selatan**  
> Portal Pengawasan Terpadu yang mengintegrasikan **e-Aurel (e-Audit & Pencegahan)**, **SIPATUH (LHP & TLHP)**, dan **Besti-Konsel (SKBT / Bebas Temuan)** dalam satu pintu masuk berbasis **Next.js App Router** dan **FastAPI (Python 3.12+)**.

---

## 1. Visi & Prinsip Dasar

1. **Portal Satu Pintu (*Single Entry*)**
   Halaman utama (`/`) berupa website portal publik Inspektorat Daerah Kabupaten Konawe Selatan yang menampilkan profil singkat, informasi layanan, dan *launcher* ke seluruh aplikasi di dalamnya (`e-Aurel`, `SIPATUH`, `Besti-Konsel`, verifikasi surat QR, dll.).
2. **Satu Sumber Data (*Single Source of Truth*)**
   Tidak boleh ada duplikasi pemilik data antar aplikasi. Setiap aplikasi mengelola domainnya sendiri (*write*), sementara aplikasi lain **membaca secara *read-only*** melalui API internal *server-to-server*.
3. **Autentikasi Terpusat Mengikuti Standar SIPATUH**
   Seluruh aplikasi menggunakan mekanisme login ASN berbasis **EGOV** + biodata **SIMPEG** dengan **JWT `HttpOnly` Cookie + CSRF Guard + Auto-Refresh Token**. Yang membedakan akses antar modul adalah **role & permission** (termasuk *Irban scoping* I–V).
   > *Catatan pengecualian:* Akun **Non-ASN** (Kepala Desa / Perangkat Desa / pemohon di luar `egov`) tetap diisolasi khusus untuk layanan pengajuan SKBT pada **Besti-Konsel** dan tidak memiliki akses ke `e-Aurel` maupun `SIPATUH`.
4. **Verifikasi Akhir Tetap oleh Manusia**
   Baik verifikasi TLHP di SIPATUH maupun hasil **Audit Awal Otomatis (Gemini)** di e-Aurel bersifat **pendukung keputusan (*decision support*)**. Penetapan temuan dan status *"Sesuai"* tetap wajib melalui telaah auditor manusia.

---

## 2. Peta Ekosistem & Kepemilikan Data (*Single Source of Truth*)

```mermaid
flowchart LR
    EGOV["egov (MySQL, Read-Only)"] --> AUTH["SSO & Auth (Standar SIPATUH)"]
    SIMPEG["simpeg (MySQL, Read-Only)"] --> AUTH

    AUTH --> EAUREL["e-Aurel (FastAPI + MySQL: eaurel)"]
    AUTH --> SIPATUH["SIPATUH (NestJS + MySQL: sipatuh)"]
    AUTH --> BESTI["Besti-Konsel (NestJS + MySQL: besti_konsel)"]

    EAUREL -- "Read-Only API: PKPT, ST, Tim, Jadwal" --> SIPATUH
    SIPATUH -- "Read-Only API: LHP, Temuan, TLHP, Agregasi" --> EAUREL
    SIPATUH -- "Read-Only API: Status Temuan Inspektorat" --> BESTI
    BESTI -- "Read-Only API: Statistik Layanan SKBT" --> EAUREL
```

| Sumber Utama | Data yang Dikelola (*Write*) | Dibaca Secara *Read-Only* Oleh |
| :--- | :--- | :--- |
| **`egov` & `simpeg`** | Kredensial ASN, NIP, nama, gelar, jabatan, unit kerja OPD | `e-Aurel`, `SIPATUH`, `Besti-Konsel` |
| **`e-Aurel`** | Portal publik, **PKPT Berbasis Risiko**, **Agenda & Surat Tugas (ST)**, Perencanaan Kebutuhan, **Pengawasan Bulanan (SPJ)**, **Audit Awal (Gemini)**, **SIMPEL DESA**, Pencegahan (MCSP, SPI, UPG, SAKIP, Konsultasi, MR, SPIP, Logbook UKPBJ), **JDIH Pengawasan** | **`SIPATUH`** (referensi PKPT, Nomor ST, objek pemeriksaan & susunan tim saat membuat LHP) |
| **`SIPATUH`** | **LHP**, **Temuan**, **Rekomendasi**, **Tindak Lanjut** (*append-only*), **Verifikasi Manual**, **Surat Peringatan (SP1–SP3)**, **TTE BSrE** | **`e-Aurel`** (dasbor, laporan berkala Bupati, analisis pola temuan) & **`Besti-Konsel`** (cek bebas temuan Inspektorat) |
| **`Besti-Konsel`** | Permohonan **SKBT**, approval berjenjang & SLA, PDF + QR verifikasi, akun **Non-ASN** lokal, catatan temuan eksternal (BPK/APIP lain) | **`e-Aurel`** (statistik layanan publik di portal & dasbor pimpinan) |

> **Catatan Overlap:** Menu `#lhp` pada e-Aurel versi lama **tidak dibangun ulang**. Seluruh siklus LHP & TLHP dipusatkan sepenuhnya di **SIPATUH**. Pada **Besti-Konsel**, sumber temuan Inspektorat ditarik dari SIPATUH (`source: "SIPATUH"`), sedangkan temuan eksternal seperti BPK tetap dapat dicatat terpisah (`source: "EKSTERNAL"`).

---

## 3. Matriks Autentikasi & Level Akses

Satu identitas login (`username`/`password` EGOV) dengan hak akses berbeda per aplikasi:

| Role / Kelompok | Portal (`/`) | `e-Aurel` (`/eaurel`) | `SIPATUH` (`/sipatuh`) | `Besti-Konsel` (`/besti-konsel`) |
| :--- | :---: | :---: | :---: | :---: |
| **Super Admin / Inspektur** | ✅ | Penuh | Penuh + TTE BSrE | Penuh |
| **Admin Irban / Auditor** | ✅ | Sesuai Irban I–V | Sesuai Irban I–V | Verifikator |
| **Bupati** | ✅ | *Read-only* (Dasbor & Laporan) | *Read-only* (Dasbor & Laporan) | *Read-only* (Ringkasan) |
| **ASN Umum (EGOV)** | ✅ | ❌ | ❌ | Pengaju SKBT |
| **Non-ASN (Lokal Besti-Konsel)** | ✅ | ❌ | ❌ | Pengaju SKBT |

### Prinsip Integrasi Antar Service
- Komunikasi lintas aplikasi memakai **REST API internal (*read-only*)** yang diamankan dengan **Service API Key / HMAC header**, bukan saling tulis langsung ke database aplikasi lain.
- Saat dokumen resmi diterbitkan (mis. LHP di SIPATUH atau SKBT di Besti-Konsel), data referensi dari aplikasi lain disimpan sebagai **snapshot** agar keabsahan dokumen arsip tidak berubah bila master data diedit di masa depan.
- Cookie sesi `HttpOnly` cukup berlaku untuk satu host, karena ketiga aplikasi dibuka di satu alamat. Jangan memakai domain induk (`*.konaweselatankab.go.id`): cookie akan terkirim ke semua situs pemda lain.

---

## 4. Arsitektur Frontend (`frontend/`)

Stack: **Next.js App Router**, **React 19**, **TypeScript (`strict: true`)**, **Tailwind CSS 4**, **TanStack Query**, **Zustand**.

Menggabungkan kejelasan domain besar per aplikasi (**`eaurel/`**, **`sipatuh/`**, **`besti-konsel/`**) dengan web landing terpisah di luar direktori aplikasi (**`(landing)/`**), serta pola modular dari `e-office2026` & `nextjs-kkn-modular-architecture`.

```text
frontend/
├── next.config.ts                       # Meneruskan /api/v1, /sipatuh, dan /besti-konsel (satu alamat)
├── public/portal/                       # tema.css dan bingkai.css, dipakai bersama ketiga aplikasi
├── tsconfig.json                        # strict: true, alias @/* -> ./src/*
└── src/
    ├── app/
    │   ├── (landing)/                   # Web Landing / Portal Utama (URL: /)
    │   │   ├── layout.tsx
    │   │   ├── page.tsx                 # Profil Inspektorat + Launcher Aplikasi
    │   │   └── components/              # Hero, kartu aplikasi, footer portal
    │   │
    │   ├── (auth)/                      # Login terpusat (URL: /login) — metode EGOV SIPATUH
    │   │   ├── layout.tsx
    │   │   └── login/
    │   │       ├── page.tsx
    │   │       └── components/
    │   │           └── FormLogin.tsx
    │   │
    │   ├── eaurel/                      # Direktori besar aplikasi e-Aurel (/eaurel/...)
    │   │   ├── (publish)/               # Opsional: halaman publik e-Aurel (mis. JDIH publik)
    │   │   │   ├── layout.tsx
    │   │   │   └── jdih/
    │   │   └── (admin)/                 # Area terproteksi (Auth Guard + Irban Scoping)
    │   │       ├── layout.tsx           # Shell, Sidebar, Header, Auth Guard
    │   │       ├── dashboard/           # Ringkasan pekerjaan & KPI gabungan
    │   │       ├── pkpt/                # Modul halaman (contoh pola standar):
    │   │       │   ├── page.tsx
    │   │       │   ├── components/      # ModalTambah, ModalEdit, ModalHapus, Tabel, Filter
    │   │       │   ├── hooks/           # usePkpt.ts (TanStack Query)
    │   │       │   ├── services/        # pkptService.ts (pemanggil API)
    │   │       │   └── types.ts         # Interface / DTO khusus modul
    │   │       ├── agenda-st/           # Agenda & Surat Tugas
    │   │       ├── laporan-berkala/     # Laporan untuk Bupati (tarik agregasi SIPATUH)
    │   │       ├── perencanaan-kebutuhan/
    │   │       ├── pengawasan-spj/      # Pengawasan Bulanan (SPJ)
    │   │       ├── audit-ai/            # Audit Awal Otomatis (Gemini)
    │   │       ├── analisis-temuan/     # Pola temuan (read-only dari SIPATUH)
    │   │       ├── simpel-desa/         # Risiko & pengawasan desa
    │   │       ├── pencegahan/          # mcsp, spi, upg, sakip, konsultasi, mr, spip, logbook-ukpbj
    │   │       ├── administrasi/        # pengguna, pegawai, riwayat
    │   │       └── jdih/                # Manajemen referensi regulasi (+ sumber RAG tahap 2)
    │
    ├── components/                      # Komponen UI GLOBAL (lintas seluruh aplikasi)
    │   ├── layout/                      # Header, SideBar, TitleBar, ConfirmDeleteModal
    │   └── items/                       # BButton, BInput, BInputSelect, BInputDate, BInputFile,
    │                                    # BAutoComplete, BModal, BPagination, BSkeleton, BChart
    ├── hooks/                           # Global hooks (useCrudMutation, useDebounced, useForm)
    ├── lib/                             # api.ts (publik), api_secure.ts (HttpOnly + CSRF + refresh)
    ├── store/                           # Zustand (useAuthStore, useAppStore, useUrlStore)
    ├── types/                           # Skema/interface TypeScript global (ApiResponse, Pagination, User)
    ├── constants/                       # Konfigurasi menu, role, warna, konstanta instansi
    └── utilities/                       # Helper format rupiah, tanggal Indonesia, pagination
```

> **Konvensi Penting Frontend:**
> - **Route Group `(admin)` / `(publish)`** di dalam direktori besar tidak mengubah URL (mis. `app/eaurel/(admin)/pkpt/page.tsx` diakses di `/eaurel/pkpt`).
> - Setiap halaman/modul memiliki direktori sendiri berisi **`components/`** (termasuk popup tambah, ubah, dan hapus spesifik modul), **`hooks/`**, **`services/`**, dan **`types.ts`**.
> - Komponen umum (seperti `BModal`, `BPagination`, `ConfirmDeleteModal`, input form standar) diletakkan di `src/components/`.
> - **TanStack Query** untuk *server state*, **Zustand** untuk *global client state*.
> - Tidak ada penyimpanan JWT di `localStorage`; semua request terautentikasi memakai `credentials: "include"` + header `X-CSRF-Token`.

---

## 5. Arsitektur Backend (`backend/`)

Stack: **FastAPI (Python 3.12+)**, **SQLAlchemy 2.x Async**, **Pydantic v2**, **Alembic**, **MySQL**, **Ruff**, **pytest**.

Mengadopsi pola multi-DB dan per-fitur `{route, schema, service}` dari `e-office2026` dan `fastapi-kkn-modular-architecture`:

```text
backend/
├── main.py                              # App factory create_application() + CORS + /uploads mount
├── pyproject.toml                       # Dependensi, konfigurasi Ruff & pytest
├── alembic.ini                          # Khusus DB utama writable: eaurel
├── alembic/
│   └── versions/                        # YYYYMMDD_HHMM_<rev>_<slug>.py
├── app/
│   ├── core/                            # config, cookies, csrf, security (EGOV+JWT),
│   │                                    # exceptions, lifespan, logging, rate_limit
│   ├── db/
│   │   ├── base.py
│   │   ├── session_eaurel.py            # Read/Write (DB utama e-Aurel)
│   │   ├── session_egov.py              # Read-Only (autentikasi ASN EGOV)
│   │   ├── session_simpeg.py            # Read-Only (biodata, jabatan, OPD SIMPEG)
│   │   └── transaction.py               # commit_or_raise_unique_conflict(session)
│   ├── models/
│   │   ├── egov/                        # Mapping tabel read-only EGOV
│   │   ├── simpeg/                      # Mapping tabel read-only SIMPEG
│   │   └── eaurel/                      # auth/, master/, operational/ (dikelola Alembic)
│   ├── global_schemas/                  # Pydantic v2 global: ApiResponse, Pagination, BaseDTO
│   ├── services/
│   │   ├── crud_service.py              # CRUDBase[ModelType: Base]
│   │   ├── integrations/
│   │   │   ├── sipatuh_client.py        # Client read-only API SIPATUH (LHP, Temuan, TLHP)
│   │   │   └── besti_client.py          # Client read-only API Besti-Konsel (statistik SKBT)
│   │   └── ai_audit/
│   │       ├── rule_engine.py           # Validasi deterministik angka & kelengkapan dokumen
│   │       ├── gemini_client.py         # Integrasi Gemini (Structured JSON Output)
│   │       └── rag_jdih.py              # (Tahap 2) Retrieval regulasi JDIH & pola temuan
│   ├── api/
│   │   ├── deps.py                      # get_db_eaurel, get_db_egov, get_db_simpeg,
│   │   │                                # get_current_user, require_roles(...)
│   │   └── v1/
│   │       ├── router.py                # Registrasi seluruh router (/api/v1) + /health
│   │       └── endpoints/
│   │           ├── auth/                # route.py, schema.py, service.py
│   │           ├── pkpt/                # route.py, schema.py, service.py
│   │           ├── agenda_st/           # route.py, schema.py, service.py
│   │           ├── laporan_berkala/     # route.py, schema.py, service.py
│   │           ├── perencanaan_kebutuhan/
│   │           ├── pengawasan_spj/      # route.py, schema.py, service.py
│   │           ├── audit_ai/            # route.py, schema.py, service.py
│   │           ├── analisis_temuan/     # Proxy/agregasi read-only dari SIPATUH
│   │           ├── simpel_desa/         # route.py, schema.py, service.py
│   │           ├── pencegahan/          # Sub-folder per modul (mcsp, spi, upg, sakip, dll.)
│   │           ├── jdih/                # route.py, schema.py, service.py
│   │           ├── administrasi/        # pengguna, pegawai, riwayat
│   │           └── internal/            # Endpoint read-only khusus service-to-service
│   │                                    # (dikonsumsi SIPATUH & Besti-Konsel)
│   └── utils/                           # Helper murni (formatting, parser PDF, dsb.)
├── scripts/                             # Seeder, importer PKPT, dsb.
└── tests/
    ├── conftest.py
    ├── unit/
    └── integration/
```

### Format Envelope API Seragam
- **Sukses:**
  ```json
  { "success": true, "statusCode": 200, "message": "OK", "data": {}, "meta": { "total": 0 } }
  ```
- **Gagal:**
  ```json
  { "success": false, "statusCode": 400, "message": "Pesan kesalahan", "errors": [] }
  ```

---

## 6. Rancangan Audit Awal Otomatis dengan **Gemini** (Hybrid)

Alih-alih langsung membangun RAG yang kompleks di awal atau murni mengandalkan *prompt* bebas, **e-Aurel** memakai pendekatan **Hybrid Bertahap**:

### Tahap 1 — *Rule Engine* + **Direct Gemini** (*MVP*)
1. **Rule Check Deterministik (Python)**
   Memeriksa hal-hal pasti sebelum masuk ke AI: kelengkapan lampiran wajib, kesesuaian penjumlahan nominal SPJ vs pagu/realisasi, duplikasi nomor kwitansi/dokumen, dan format tanggal.
2. **Direct Gemini (Structured JSON Output)**
   Dokumen (PDF/ekstraksi teks SPJ, KAK, kontrak, laporan realisasi) dikirim ke Gemini dengan *system instruction* berbasis kerangka **SAIPI** dan skema JSON baku:
   - `ringkasan_dokumen`
   - `indikasi_risiko` (rendah / sedang / tinggi)
   - `potensi_ketidaksesuaian` (uraian kondisi, bukti/halaman rujukan, kategori)
   - `saran_pengujian_lanjutan` (poin verifikasi untuk auditor manusia)

### Tahap 2 — Penambahan **RAG** (Regulasi & Pola Historis)
- **Sumber knowledge base RAG**:
  1. Dokumen di modul **JDIH Pengawasan** (Perbup Konawe Selatan, UU/PP Keuangan Daerah, Permendagri, SAIPI).
  2. Ringkasan **pola temuan historis** (*read-only*, teranonimisasi bila perlu) dari **SIPATUH**.
- **Tujuan**: setiap catatan audit awal dari Gemini wajib menyertakan **kutipan pasal/regulasi aktual** dari hasil retrieval, sehingga menekan risiko halusinasi dasar hukum.

> **Keamanan & Kepatuhan:** Seluruh output Gemini disimpan dengan status `DRAFT_AI` dan hanya dapat diubah menjadi catatan kerja/rekomendasi setelah direviu oleh auditor (`AT → Katim → Dalnis → Irban`).

---

## 7. Roadmap Implementasi Bertahap

1. **Tahap 1 — Fondasi & Portal**
   - Scaffolding `backend/` (FastAPI multi-DB + auth EGOV/SIMPEG + envelope + exception handler).
   - Scaffolding `frontend/` (Next.js App Router: `(landing)/`, `(auth)/login`, komponen global `B*`, `api_secure.ts`).
   - Halaman **Website Portal e-Aurel (`/`)** + App Launcher ke `e-Aurel`, `SIPATUH`, dan `Besti-Konsel`.
2. **Tahap 2 — Core e-Audit & Integrasi Dua Arah**
   - Modul `pkpt`, `agenda-st`, `pengawasan-spj`, `jdih`, `administrasi`.
   - Endpoint internal `e-Aurel → SIPATUH` (referensi PKPT & ST).
   - Integrasi `SIPATUH → e-Aurel` (agregasi dasbor, laporan berkala, analisis temuan) & `SIPATUH → Besti-Konsel` (cek bebas temuan).
3. **Tahap 3 — Audit Awal Otomatis (Gemini)**
   - Implementasi `rule_engine.py` + `gemini_client.py` (Tahap 1 Hybrid) pada modul `audit-ai` & `pengawasan-spj`.
   - UI penelaahan hasil AI oleh auditor (terima/tolak/catatan).
4. **Tahap 4 — Modul Pencegahan, SIMPEL DESA & RAG**
   - Modul `simpel-desa` dan kelompok `pencegahan` (MCSP, SPI, UPG, SAKIP, Konsultasi, MR, SPIP, Logbook UKPBJ).
   - Aktivasi **RAG JDIH** & pola temuan historis dari SIPATUH.

---

## Status Pelaksanaan (25 Desember 2026)

**Satu alamat.** Pengguna hanya membuka alamat portal (lokal: `http://localhost:3000`). Portal meneruskan `/sipatuh` dan `/besti-konsel` ke aplikasi aslinya (Next.js *multi-zones*), dan API masing-masing ikut di bawah awalan itu. Repo, backend, dan database tetap terpisah.

| Alamat | Diteruskan ke | Pengaturan |
| :--- | :--- | :--- |
| `/api/v1` | backend e-Aurel (8000) | `EAUREL_API_URL` di portal |
| `/sipatuh` | frontend SIPATUH (3002) → backend (3001) | `SIPATUH_APP_URL` di portal, `NEXT_PUBLIC_BASE_PATH=/sipatuh` di SIPATUH |
| `/besti-konsel` | frontend Besti-Konsel (3004) → backend (3003) | `BESTI_APP_URL` di portal, `NEXT_PUBLIC_BASE_PATH=/besti-konsel` di Besti-Konsel |

- `NEXT_PUBLIC_BASE_PATH` dibaca saat *build*. Bila kosong, SIPATUH dan Besti-Konsel berjalan sendiri seperti semula.
- `FRONTEND_URL` di backend Besti-Konsel harus alamat portal ditambah `/besti-konsel`, karena dipakai di kode QR SKBT. Alamat QR lama (`/verifikasi/<kode>`) dialihkan oleh portal.
- Tab aplikasi ada di `AppShell.tsx` (portal) dan `tab-aplikasi.tsx` (dua aplikasi lain). Ubah ketiganya bersamaan.

**Login satu kali:** cookie `konsel_sso` dibuat setelah kata sandi EGOV cocok. Tiap aplikasi menukarnya lewat `POST /auth/sso` dan tetap memeriksa hak aksesnya sendiri. Keluar dari satu aplikasi mengakhiri ketiganya. Akun Non-ASN masuk lewat `/besti-konsel/login`.

**Sudah tersambung ke backend:** PKPT, Agenda & ST, Pengawasan SPJ, Audit Awal, JDIH (internal dan publik di `/jdih`), SIMPEL DESA, Pencegahan, Dasbor, Laporan Berkala, Analisis Temuan, Perencanaan Kebutuhan, Pengguna, Pegawai, dan Riwayat Perubahan. Admin Irban dan auditor hanya bisa mengubah data wilayahnya sendiri.

**Laporan Berkala:** tiap triwulan berstatus Draf, Siap Kirim, lalu Disampaikan. Angka dikunci saat disampaikan, dan hanya administrator utama yang mengubah status. Tren realisasi PKPT dihitung dari `pkpt_realisasi`, yang mulai mencatat sejak 25 Desember 2026.

**Batas percobaan login:** e-Aurel menahan 10 kali gagal per alamat dan akun, serta 60 kali gagal per alamat, dalam 5 menit (dihitung per proses). SIPATUH dan Besti-Konsel hanya memercayai `X-Forwarded-For` dari proxy lokal. Di produksi, portal harus berada di belakang reverse proxy yang mengisi sendiri header itu, karena Next.js meneruskan nilai kiriman klien.

**Persetujuan SKBT:** setiap tahap hanya diputuskan perannya sendiri (verifikator, Irban, Inspektur) atau administrator utama. SKBT hanya diterbitkan Inspektur atau administrator utama.

**Risiko desa (SIMPEL DESA):** jumlah tanda yang terpenuhi, 0–1 rendah, 2–3 sedang, 4 atau lebih tinggi. Realisasi di atas pagu dihitung satu tanda. Aturan ini usulan awal dan belum ditetapkan Inspektorat.

**Tampilan bersama:** acuan bentuknya SIPATUH dan Besti-Konsel. Warna ada di `public/portal/tema.css`. Ukuran kartu angka, tabel, eyebrow, dan warna status e-Aurel ada di `src/app/globals.css` (kelas `.ea-*`), dipakai lewat `Metric`, `CariInput`, `BButton`, dan `StatusBadge` di `components/items/`. Halaman baru memakai komponen itu, dan setiap menu di `eaurelMenu.ts` wajib punya ikon.

**`SIPATUH → Besti-Konsel` (cek bebas temuan):** Besti-Konsel memeriksa temuan terbuka atas NIP/NIK pemohon saat pengajuan, setiap persetujuan, dan sebelum SKBT terbit. Yang ditahan hanya pemilik temuan, bukan seluruh ASN di instansinya. Temuan yang belum dicatat pemiliknya tampil sebagai peringatan bagi petugas.

**`e-Aurel → SIPATUH` (rujukan Surat Tugas dan PKPT):** SIPATUH membaca `GET /internal/surat-tugas` dengan header `X-Internal-API-Key` (`INTERNAL_API_KEY` di e-Aurel harus sama dengan `EAUREL_API_KEY` di SIPATUH). Pilihan ini opsional saat LHP dicatat, dan isinya disimpan sebagai salinan di LHP, jadi perubahan di e-Aurel setelahnya tidak mengubah arsip. Admin Irban hanya bisa memilih Surat Tugas wilayahnya atau yang lintas Irban. Bila e-Aurel mati, LHP tetap bisa disimpan tanpa rujukan.

**Perencanaan Kebutuhan:** Admin Irban mengusulkan, administrator utama memutuskan. Usulan yang sudah diputuskan tidak bisa diubah Admin Irban. Bentuk modul ini usulan awal karena belum ada uraian resminya.

**Pegawai:** dibaca langsung dari SIMPEG untuk instansi `SIMPEG_INSTANSI_ID`. `biodata.gol` berisi `jns_golongan_id` atau tulisan seperti `III/a`, bukan kolom `ID`. Wilayah Irban dibaca dari nama jabatan.

**Riwayat Perubahan:** `app/core/riwayat.py` mencatat setiap tambah, ubah, dan hapus lewat sesi SQLAlchemy, jadi modul baru ikut tercatat. Perintah `insert`/`update`/`delete` massal tidak lewat sini dan harus dicatat sendiri. Administrator modul hanya melihat riwayat hak akses.

**Belum dikerjakan:**

- Migrasi Alembic dan database produksi. Skema lokal dibuat `create_all`, yang hanya menambah tabel baru, bukan kolom baru.
- **Perencanaan terakhir:** Audit AI (kunci Gemini, uji dengan dokumen nyata, lalu RAG JDIH).

**Aturan hak akses:** akun dan kata sandi hanya ada di EGOV. Setiap aplikasi menyimpan sendiri username, ID akun EGOV, dan level aksesnya, dan akses di satu aplikasi tidak berlaku di aplikasi lain. Akun tanpa level akses ditolak. *Administrator utama* mengelola semua pengguna. *Administrator modul* (`admin_modul`) hanya mendaftarkan dan mengatur pengguna biasa di aplikasinya, tidak bisa mengatur sesama administrator, dan tidak melihat data pengawasan.

**Aturan data contoh:** hanya dipakai saat server tidak terjangkau, selalu diberi label, dan tidak pernah menggantikan penolakan dari server. Login yang ditolak tidak membuka mode contoh.
