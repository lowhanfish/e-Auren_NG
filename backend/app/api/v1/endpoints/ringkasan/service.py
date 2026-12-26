import asyncio
from datetime import UTC, date, datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser
from app.api.v1.endpoints.ringkasan.schema import (
    AktivitasItem,
    AnalisisTemuanSummary,
    AngkaTriwulan,
    DashboardSummary,
    JumlahItem,
    LaporanBerkalaSummary,
    PenyerapanSpj,
    RingkasanPkpt,
    StatusLaporan,
    SumberBesti,
    SumberSipatuh,
    TrenPkpt,
    TriwulanItem,
)
from app.core.exceptions import ConflictException
from app.db.transaction import commit_or_raise_unique_conflict
from app.models.eaurel.operational import (
    AgendaSuratTugas,
    AuditAiHasil,
    LaporanTriwulan,
    PengawasanSpj,
    PkptKegiatan,
    PkptRealisasi,
)
from app.services.integrations import besti_client, sipatuh_client
from app.services.integrations.http_client import IntegrationError

JUMLAH_AKTIVITAS = 5


async def _sumber_sipatuh(tahun: int, irban_id: str | None) -> SumberSipatuh:
    try:
        data = await sipatuh_client.fetch_summary(tahun=tahun, irban_id=irban_id)
    except IntegrationError as exc:
        return SumberSipatuh(status=exc.status, pesan=exc.message)
    return SumberSipatuh(status="terhubung", pesan="Data SIPATUH berhasil ditarik.", data=data)


async def _sumber_besti() -> SumberBesti:
    try:
        data = await besti_client.fetch_stats()
    except IntegrationError as exc:
        return SumberBesti(status=exc.status, pesan=exc.message)
    return SumberBesti(status="terhubung", pesan="Data Besti-Konsel berhasil ditarik.", data=data)


async def _ringkasan_pkpt(db: AsyncSession, tahun: int, irban_id: str | None) -> RingkasanPkpt:
    filters = [PkptKegiatan.tahun == tahun]
    if irban_id:
        filters.append(PkptKegiatan.irban_id == irban_id)

    total, anggaran, hari_orang, rata = (
        await db.execute(
            select(
                func.count(PkptKegiatan.id),
                func.sum(PkptKegiatan.anggaran),
                func.sum(PkptKegiatan.hari_orang),
                func.avg(PkptKegiatan.realisasi),
            ).where(*filters)
        )
    ).one()

    async def per(kolom) -> list[JumlahItem]:
        jumlah = func.count(PkptKegiatan.id)
        rows = await db.execute(
            select(kolom, jumlah).where(*filters).group_by(kolom).order_by(jumlah.desc(), kolom)
        )
        return [JumlahItem(label=label, jumlah=n) for label, n in rows.all()]

    return RingkasanPkpt(
        total=total,
        anggaran=float(anggaran or 0),
        hari_orang=int(hari_orang or 0),
        rata_realisasi=round(float(rata or 0), 1),
        per_jenis=await per(PkptKegiatan.jenis),
        per_status=await per(PkptKegiatan.status),
    )


async def _tren_pkpt(db: AsyncSession, tahun: int, irban_id: str | None) -> list[TrenPkpt]:
    """Rata-rata realisasi semua kegiatan di akhir tiap bulan, sejak pencatatan pertama."""
    filters = [PkptKegiatan.tahun == tahun]
    if irban_id:
        filters.append(PkptKegiatan.irban_id == irban_id)
    kegiatan = set((await db.execute(select(PkptKegiatan.id).where(*filters))).scalars())
    riwayat = (
        await db.execute(
            select(PkptRealisasi.pkpt_id, PkptRealisasi.tanggal, PkptRealisasi.realisasi)
            .join(PkptKegiatan, PkptKegiatan.id == PkptRealisasi.pkpt_id)
            .where(*filters, PkptRealisasi.tanggal <= date(tahun, 12, 31))
            .order_by(PkptRealisasi.tanggal)
        )
    ).all()
    hari_ini = date.today()
    akhir = 12 if hari_ini.year > tahun else hari_ini.month if hari_ini.year == tahun else 0
    if not riwayat:
        return []
    pertama = riwayat[0].tanggal
    awal = pertama.month if pertama.year == tahun else 1

    tren = []
    for bulan in range(awal, akhir + 1):
        # Riwayat terurut tanggal, jadi nilai terakhir per kegiatan yang tersisa
        terakhir = {
            r.pkpt_id: r.realisasi
            for r in riwayat
            if (r.tanggal.year, r.tanggal.month) <= (tahun, bulan)
        }
        tren.append(TrenPkpt(bulan=bulan, persen=round(sum(terakhir.values()) / len(kegiatan), 1)))
    return tren


async def _spj_per_bulan(
    db: AsyncSession, tahun: int, irban_id: str | None
) -> list[tuple[str, int, float, float]]:
    stmt = (
        select(
            PengawasanSpj.periode_bulan,
            func.count(PengawasanSpj.id),
            func.sum(PengawasanSpj.nilai_pagu),
            func.sum(PengawasanSpj.nilai_realisasi),
        )
        .where(PengawasanSpj.periode_bulan.like(f"{tahun}-%"))
        .group_by(PengawasanSpj.periode_bulan)
        .order_by(PengawasanSpj.periode_bulan)
    )
    if irban_id:
        stmt = stmt.where(PengawasanSpj.irban_id == irban_id)
    rows = (await db.execute(stmt)).all()
    return [(periode, n, float(pagu or 0), float(real or 0)) for periode, n, pagu, real in rows]


def _utc(value: datetime) -> datetime:
    # SQLite dan MySQL mengembalikan datetime tanpa zona; nilainya disimpan dalam UTC
    return value if value.tzinfo else value.replace(tzinfo=UTC)


async def _aktivitas(db: AsyncSession, irban_id: str | None) -> list[AktivitasItem]:
    st_stmt = select(AgendaSuratTugas)
    if irban_id:
        st_stmt = st_stmt.where(AgendaSuratTugas.irban_id == irban_id)
    surat = (
        await db.execute(
            st_stmt.order_by(AgendaSuratTugas.updated_at.desc()).limit(JUMLAH_AKTIVITAS)
        )
    ).scalars()
    hasil_ai = (
        await db.execute(
            select(AuditAiHasil).order_by(AuditAiHasil.updated_at.desc()).limit(JUMLAH_AKTIVITAS)
        )
    ).scalars()

    items = [
        AktivitasItem(
            id=st.id,
            judul=f"Surat Tugas {st.nomor_st}: {st.judul_penugasan}",
            sumber="e-Aurel",
            waktu=_utc(st.updated_at),
            status=st.status,
        )
        for st in surat
    ]
    items += [
        AktivitasItem(
            id=ai.id,
            judul=f"Audit awal: {ai.judul_dokumen} (risiko {ai.indikasi_risiko})",
            sumber="Audit AI",
            waktu=_utc(ai.updated_at),
            status=ai.status_reviu,
        )
        for ai in hasil_ai
    ]
    return sorted(items, key=lambda i: i.waktu, reverse=True)[:JUMLAH_AKTIVITAS]


async def get_dashboard(db: AsyncSession, *, tahun: int, irban_id: str | None) -> DashboardSummary:
    pkpt = await _ringkasan_pkpt(db, tahun, irban_id)
    spj = await _spj_per_bulan(db, tahun, irban_id)
    draft_ai = (
        await db.execute(
            select(func.count(AuditAiHasil.id)).where(AuditAiHasil.status_reviu == "DRAFT_AI")
        )
    ).scalar_one()
    aktivitas = await _aktivitas(db, irban_id)
    sipatuh, besti = await asyncio.gather(_sumber_sipatuh(tahun, irban_id), _sumber_besti())
    return DashboardSummary(
        tahun=tahun,
        pkpt=pkpt,
        tren_pkpt=await _tren_pkpt(db, tahun, irban_id),
        draft_ai=draft_ai,
        penyerapan_spj=[
            PenyerapanSpj(
                periode=periode,
                pagu=pagu,
                realisasi=real,
                persen=round(real / pagu * 100, 1) if pagu else 0,
            )
            for periode, _, pagu, real in spj
        ],
        aktivitas=aktivitas,
        sipatuh=sipatuh,
        besti=besti,
    )


async def _angka_triwulan(
    db: AsyncSession, tahun: int, irban_id: str | None
) -> list[AngkaTriwulan]:
    angka = [AngkaTriwulan() for _ in range(4)]
    st_stmt = select(AgendaSuratTugas.tanggal_st).where(
        AgendaSuratTugas.tanggal_st.between(date(tahun, 1, 1), date(tahun, 12, 31))
    )
    if irban_id:
        st_stmt = st_stmt.where(AgendaSuratTugas.irban_id == irban_id)
    for tanggal in (await db.execute(st_stmt)).scalars():
        angka[(tanggal.month - 1) // 3].surat_tugas += 1

    for periode, jumlah, pagu, real in await _spj_per_bulan(db, tahun, irban_id):
        bulan = int(periode[5:7])
        if not 1 <= bulan <= 12:
            continue
        item = angka[(bulan - 1) // 3]
        item.spj += jumlah
        item.pagu += pagu
        item.realisasi += real
    return angka


async def _triwulan(db: AsyncSession, tahun: int, irban_id: str | None) -> list[TriwulanItem]:
    laporan = {
        baris.triwulan: baris
        for baris in (
            await db.execute(select(LaporanTriwulan).where(LaporanTriwulan.tahun == tahun))
        ).scalars()
    }
    hasil = []
    for n, angka in enumerate(await _angka_triwulan(db, tahun, irban_id), start=1):
        baris = laporan.get(n)
        if baris is None:
            hasil.append(TriwulanItem(triwulan=n, **angka.model_dump()))
            continue
        tampil = angka
        # Angka yang disampaikan mencakup semua wilayah, jadi tidak dipakai untuk satu Irban
        if baris.angka_json and irban_id is None:
            tampil = AngkaTriwulan.model_validate_json(baris.angka_json)
        hasil.append(
            TriwulanItem(
                triwulan=n,
                status=baris.status,
                disampaikan_pada=_utc(baris.disampaikan_pada) if baris.disampaikan_pada else None,
                disampaikan_oleh=baris.disampaikan_oleh,
                berubah=tampil != angka,
                **tampil.model_dump(),
            )
        )
    return hasil


_BOLEH_KE: dict[str, set[str]] = {
    "Draf": {"Siap Kirim"},
    "Siap Kirim": {"Draf", "Disampaikan"},
    "Disampaikan": {"Draf"},
}


async def ubah_status_laporan(
    db: AsyncSession, *, tahun: int, triwulan: int, status: StatusLaporan, user: AuthenticatedUser
) -> TriwulanItem:
    if date(tahun, triwulan * 3 - 2, 1) > date.today():
        raise ConflictException(message="Triwulan ini belum dimulai.")
    baris = (
        await db.execute(
            select(LaporanTriwulan).where(
                LaporanTriwulan.tahun == tahun, LaporanTriwulan.triwulan == triwulan
            )
        )
    ).scalar_one_or_none()
    sekarang = baris.status if baris else "Draf"
    if status not in _BOLEH_KE[sekarang]:
        raise ConflictException(
            message=f"Laporan berstatus {sekarang} tidak bisa langsung menjadi {status}."
        )
    if baris is None:
        baris = LaporanTriwulan(tahun=tahun, triwulan=triwulan, created_by=user.username)
        db.add(baris)
    disampaikan = status == "Disampaikan"
    baris.status = status
    baris.updated_by = user.username
    baris.disampaikan_pada = datetime.now(UTC) if disampaikan else None
    baris.disampaikan_oleh = user.nama if disampaikan else None
    baris.angka_json = (
        (await _angka_triwulan(db, tahun, None))[triwulan - 1].model_dump_json()
        if disampaikan
        else None
    )
    await commit_or_raise_unique_conflict(
        db, conflict_message="Status laporan baru saja diubah orang lain. Muat ulang halaman."
    )
    return (await _triwulan(db, tahun, None))[triwulan - 1]


async def get_laporan_berkala(
    db: AsyncSession, *, tahun: int, irban_id: str | None
) -> LaporanBerkalaSummary:
    triwulan = await _triwulan(db, tahun, irban_id)
    pkpt = await _ringkasan_pkpt(db, tahun, irban_id)
    sipatuh, besti = await asyncio.gather(_sumber_sipatuh(tahun, irban_id), _sumber_besti())
    return LaporanBerkalaSummary(
        tahun=tahun, pkpt=pkpt, triwulan=triwulan, sipatuh=sipatuh, besti=besti
    )


async def get_analisis_temuan(*, tahun: int, irban_id: str | None) -> AnalisisTemuanSummary:
    return AnalisisTemuanSummary(tahun=tahun, sipatuh=await _sumber_sipatuh(tahun, irban_id))
