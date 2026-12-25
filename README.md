# e-Aurel (`e-Auren_NG`)

> **Inspektorat Daerah Kabupaten Konawe Selatan**  
> Portal Pengawasan Terpadu yang menaungi **e-Aurel (e-Audit & Pencegahan)**, **SIPATUH (LHP & TLHP)**, dan **Besti-Konsel (Layanan SKBT / Bebas Temuan)**.

---

## Dokumentasi Arsitektur

Seluruh rancangan arsitektur, peta kepemilikan data (*Single Source of Truth*), mekanisme autentikasi terpusat, struktur folder frontend/backend, serta strategi **Audit Awal Otomatis dengan Gemini (Hybrid)** tersedia di:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

## Ringkasan Teknologi

| Lapisan | Stack |
| :--- | :--- |
| **Frontend (`frontend/`)** | Next.js App Router, React 19, TypeScript (`strict`), Tailwind CSS 4, TanStack Query, Zustand |
| **Backend (`backend/`)** | FastAPI (Python 3.12+), SQLAlchemy 2.x Async, Pydantic v2, Alembic, MySQL, Ruff, pytest |
| **AI Audit** | Hybrid: Rule Engine (Python) + Gemini (Structured JSON) → RAG JDIH & pola temuan SIPATUH (tahap 2) |
| **Integrasi Ekosistem** | `egov` & `simpeg` (read-only DB), `SIPATUH` & `Besti-Konsel` (read-only internal REST API) |

---

## Struktur Utama Repositori

```text
e-Auren_NG/
├── docs/
│   └── ARCHITECTURE.md    # Blueprint lengkap portal, integrasi, FE/BE, dan Gemini AI
├── frontend/              # Next.js App Router: (landing), (auth), eaurel/, sipatuh/, besti-konsel/
└── backend/               # FastAPI modular per fitur: route.py, schema.py, service.py
```

---

## Prinsip Inti

1. **SIPATUH** adalah satu-satunya sumber kebenaran untuk **LHP, Temuan, Rekomendasi, Tindak Lanjut, SP1–SP3, dan TTE BSrE**.
2. **e-Aurel** adalah sumber kebenaran untuk **PKPT, Agenda & Surat Tugas, Pengawasan Bulanan SPJ, Audit Awal AI, SIMPEL DESA, Pencegahan, dan JDIH**.
3. **Besti-Konsel** adalah sumber kebenaran untuk **SKBT** dan menarik status temuan Inspektorat secara *read-only* dari **SIPATUH**.
4. **Login terpusat** mengikuti standar **SIPATUH** (`egov` + `simpeg` + JWT `HttpOnly` cookie + CSRF); akun **Non-ASN** tetap diisolasi khusus untuk pengajuan SKBT di `Besti-Konsel`.

## 🔗 Tautan ke Aplikasi Asli

Portal hanya membaca data SIPATUH dan Besti-Konsel. Untuk menampilkan tombol ke aplikasi aslinya (menambah LHP, mengajukan SKBT, mendaftar akun non-ASN), isi di `frontend/.env.local`:

```bash
NEXT_PUBLIC_SIPATUH_URL=https://alamat-sipatuh
NEXT_PUBLIC_BESTI_URL=https://alamat-besti-konsel
```

Status tiap modul ada di bagian akhir [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
