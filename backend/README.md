# e-Aurel Backend (FastAPI)

Backend API untuk Portal Pengawasan Terpadu **e-Aurel** — Inspektorat Daerah Kabupaten Konawe Selatan.

## Arsitektur
- **FastAPI** (Python 3.12+), **SQLAlchemy 2.x Async**, **Pydantic v2**, **Alembic**, **MySQL** (SQLite untuk dev lokal).
- **Multi-DB**: `egov` (read-only), `simpeg` (read-only), `eaurel` (read/write, dikelola Alembic).
- **Autentikasi**: Standar SIPATUH (EGOV + SIMPEG + JWT `HttpOnly` cookie + double-submit CSRF + role & Irban scoping).
- **Audit Awal AI (Hybrid)**: Rule Engine deterministik + Direct Gemini Structured JSON (mode fallback otomatis bila `GEMINI_API_KEY` belum diisi).

## Menjalankan Lokal

```bash
cd backend
cp .env.example .env
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"

# Seed data awal PKPT 2026 & JDIH (opsional untuk SQLite dev)
python scripts/seed_dev.py

# Jalankan server
uvicorn main:app --reload --port 8000
```

Dokumentasi interaktif tersedia di `http://localhost:8000/docs`.

## Testing & Lint

```bash
pytest -v
ruff check app main.py tests scripts
```

## Endpoint Utama (`/api/v1`)
- `GET /health` — Status layanan & kesiapan konfigurasi
- `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
- `GET/POST/PUT/DELETE /pkpt` — CRUD PKPT Berbasis Risiko
- `GET/POST/PUT/DELETE /agenda-st` — Agenda & Surat Tugas
- `GET/POST/PUT /pengawasan-spj` — Pengawasan Bulanan SPJ
- `GET/POST /audit-ai/analyze`, `PATCH /audit-ai/{id}/review` — Audit Awal Otomatis (Gemini Hybrid)
- `GET/POST/DELETE /jdih` — JDIH Pengawasan
- `GET /dashboard/summary`, `GET /laporan-berkala/summary`, `GET /analisis-temuan/summary` — Ringkasan lintas aplikasi (`?tahun=2026`)
- `GET /internal/{pkpt,surat-tugas,summary}` — Feed read-only terproteksi `X-Internal-API-Key` untuk `SIPATUH` & `Besti-Konsel`

## Integrasi Read-Only

Client ada di `app/services/integrations/` dan hanya melakukan `GET`. Bila sumber gagal, endpoint
ringkasan tetap menjawab 200 dengan `status` sumber selain `terhubung` dan `data: null`.

- **Besti-Konsel** — `GET /publish/stats` (publik, hanya angka agregat). Cukup isi `BESTI_API_URL`.
- **SIPATUH** — `GET /reports/summary`, `/lhp`, `/surat-peringatan`, dan `/irban`. Isi `SIPATUH_API_URL`
  dan `SIPATUH_API_KEY`; nilainya sama dengan `INTEGRASI_API_KEY` di backend SIPATUH. Kunci itu hanya
  membuka endpoint baca yang bertanda `@IzinkanIntegrasi()`.

Admin Irban dan auditor hanya menerima data
wilayahnya; `irban-1` di e-Aurel dipetakan ke kode `IRBAN_1` di SIPATUH.
