"""Seed initial PKPT 2026 & JDIH data into eaurel DB (idempotent)."""

import asyncio
from decimal import Decimal

from sqlalchemy import select

from app.db.base import EaurelBase
from app.db.session_eaurel import EaurelSessionLocal, eaurel_engine
from app.models.eaurel.operational import JdihDokumen, PkptKegiatan

INITIAL_PKPT = [
    {
        "tahun": 2026,
        "kegiatan": "Audit kinerja 10 OPD",
        "jenis": "Audit Kinerja",
        "objek": "10 OPD",
        "jadwal": "Mei–Jun",
        "hari_orang": 860,
        "anggaran": Decimal("198000000"),
        "pelaksana": "Irban 1–4",
        "risiko": "Tinggi",
        "realisasi": 65,
        "status": "Berjalan",
        "nomor_sk": "700.1/549/2026",
    },
    {
        "tahun": 2026,
        "kegiatan": "Audit pengelolaan dana BOSP",
        "jenis": "Audit Ketaatan",
        "objek": "Sekolah SD/SMP 25 kecamatan",
        "jadwal": "Agu–Sep",
        "hari_orang": 72,
        "anggaran": Decimal("353530000"),
        "pelaksana": "Irban 1–4",
        "risiko": "Tinggi",
        "realisasi": 0,
        "status": "Terjadwal",
        "nomor_sk": "700.1/549/2026",
    },
    {
        "tahun": 2026,
        "kegiatan": "Audit pengelolaan keuangan OPD",
        "jenis": "Audit Ketaatan",
        "objek": "36 OPD",
        "jadwal": "Agu–Sep",
        "hari_orang": 42,
        "anggaran": Decimal("269250000"),
        "pelaksana": "Irban 1–4, Irves",
        "risiko": "Tinggi",
        "realisasi": 40,
        "status": "Berjalan",
        "nomor_sk": "700.1/549/2026",
    },
    {
        "tahun": 2026,
        "kegiatan": "Probity audit 5 proyek strategis",
        "jenis": "Probity Audit",
        "objek": "5 proyek strategis",
        "jadwal": "Jan–Des",
        "hari_orang": 650,
        "anggaran": Decimal("517099600"),
        "pelaksana": "Irban 1–4, Irves",
        "risiko": "Tinggi",
        "realisasi": 100,
        "status": "Selesai",
        "nomor_sk": "700.1/549/2026",
    },
    {
        "tahun": 2026,
        "kegiatan": "Audit Dana Desa dan ADD",
        "jenis": "Audit Ketaatan",
        "objek": "25 kecamatan",
        "jadwal": "Jul–Agu",
        "hari_orang": 106,
        "anggaran": Decimal("578030000"),
        "pelaksana": "Irban 1–4",
        "risiko": "Tinggi",
        "realisasi": 10,
        "status": "Terlambat",
        "nomor_sk": "700.1/549/2026",
    },
]

INITIAL_JDIH = [
    {
        "nomor_peraturan": "Kepbup No. 700.1/549/2026",
        "judul": "Program Kerja Pengawasan Tahunan (PKPT) Berbasis Risiko Tahun 2026",
        "jenis": "Keputusan Bupati",
        "tahun": 2026,
        "ringkasan": (
            "Penetapan jadwal, objek pemeriksaan, HOK, dan anggaran PKPT Inspektorat Daerah."
        ),
    },
    {
        "nomor_peraturan": "Permendagri No. 77 Tahun 2020",
        "judul": "Pedoman Teknis Pengelolaan Keuangan Daerah",
        "jenis": "Permendagri",
        "tahun": 2020,
        "ringkasan": (
            "Acuan teknis penatausahaan, pertanggungjawaban SPJ, dan pelaporan keuangan daerah."
        ),
    },
]


async def seed() -> None:
    async with eaurel_engine.begin() as conn:
        await conn.run_sync(EaurelBase.metadata.create_all)

    async with EaurelSessionLocal() as session:
        existing_pkpt = (await session.execute(select(PkptKegiatan))).scalars().first()
        if existing_pkpt is None:
            for item in INITIAL_PKPT:
                session.add(PkptKegiatan(**item, created_by="seed"))

        existing_jdih = (await session.execute(select(JdihDokumen))).scalars().first()
        if existing_jdih is None:
            for doc in INITIAL_JDIH:
                session.add(JdihDokumen(**doc, created_by="seed"))

        await session.commit()
    await eaurel_engine.dispose()
    print("Seed completed successfully.")


if __name__ == "__main__":
    asyncio.run(seed())
