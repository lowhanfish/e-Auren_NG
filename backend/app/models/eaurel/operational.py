from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import EaurelBase, OperationalBaseMixin


class PkptKegiatan(OperationalBaseMixin, EaurelBase):
    """Program Kerja Pengawasan Tahunan (PKPT) Berbasis Risiko — SSOT di e-Aurel."""

    __tablename__ = "pkpt_kegiatan"

    tahun: Mapped[int] = mapped_column(Integer, index=True, default=2026, nullable=False)
    kegiatan: Mapped[str] = mapped_column(String(255), nullable=False)
    jenis: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    objek: Mapped[str] = mapped_column(String(255), nullable=False)
    jadwal: Mapped[str] = mapped_column(String(80), nullable=False)
    hari_orang: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    anggaran: Mapped[Decimal] = mapped_column(Numeric(16, 2), default=Decimal("0"), nullable=False)
    pelaksana: Mapped[str] = mapped_column(String(120), nullable=False)
    irban_id: Mapped[str | None] = mapped_column(String(30), index=True, nullable=True)
    risiko: Mapped[str] = mapped_column(String(20), default="Sedang", nullable=False)
    realisasi: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    status: Mapped[str] = mapped_column(String(30), index=True, default="Terjadwal", nullable=False)
    nomor_sk: Mapped[str | None] = mapped_column(String(120), nullable=True)
    catatan: Mapped[str | None] = mapped_column(Text, nullable=True)


class PkptRealisasi(OperationalBaseMixin, EaurelBase):
    """Riwayat realisasi PKPT untuk grafik tren; satu baris per kegiatan per hari."""

    __tablename__ = "pkpt_realisasi"
    __table_args__ = (UniqueConstraint("pkpt_id", "tanggal", name="uq_realisasi_per_hari"),)

    pkpt_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("pkpt_kegiatan.id", ondelete="CASCADE"), nullable=False
    )
    tanggal: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    realisasi: Mapped[int] = mapped_column(Integer, nullable=False)


class LaporanTriwulan(OperationalBaseMixin, EaurelBase):
    """Status penyampaian Laporan Berkala; triwulan tanpa baris berarti masih Draf."""

    __tablename__ = "laporan_triwulan"
    __table_args__ = (UniqueConstraint("tahun", "triwulan", name="uq_laporan_triwulan"),)

    tahun: Mapped[int] = mapped_column(Integer, nullable=False)
    triwulan: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False)
    disampaikan_pada: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    disampaikan_oleh: Mapped[str | None] = mapped_column(String(150), nullable=True)
    # Angka saat disampaikan, supaya laporan yang sudah diterima Bupati tidak berubah
    angka_json: Mapped[str | None] = mapped_column(Text, nullable=True)


class AgendaSuratTugas(OperationalBaseMixin, EaurelBase):
    """Agenda Pengawasan & Surat Tugas (ST) — dikonsumsi read-only oleh SIPATUH."""

    __tablename__ = "agenda_surat_tugas"

    nomor_st: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    pkpt_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("pkpt_kegiatan.id", ondelete="SET NULL"), nullable=True
    )
    judul_penugasan: Mapped[str] = mapped_column(String(255), nullable=False)
    objek_pemeriksaan: Mapped[str] = mapped_column(String(255), nullable=False)
    irban_id: Mapped[str | None] = mapped_column(String(30), index=True, nullable=True)
    tanggal_st: Mapped[date] = mapped_column(Date, nullable=False)
    tanggal_mulai: Mapped[date] = mapped_column(Date, nullable=False)
    tanggal_selesai: Mapped[date] = mapped_column(Date, nullable=False)
    ketua_tim: Mapped[str] = mapped_column(String(150), nullable=False)
    susunan_tim_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(
        String(30), index=True, default="Diterbitkan", nullable=False
    )


class PengawasanSpj(OperationalBaseMixin, EaurelBase):
    """Pengawasan Bulanan SPJ OPD / Puskesmas / Desa."""

    __tablename__ = "pengawasan_spj"

    periode_bulan: Mapped[str] = mapped_column(String(7), index=True, nullable=False)  # YYYY-MM
    opd_nama: Mapped[str] = mapped_column(String(200), index=True, nullable=False)
    nomor_spj: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    nilai_pagu: Mapped[Decimal] = mapped_column(
        Numeric(16, 2), default=Decimal("0"), nullable=False
    )
    nilai_realisasi: Mapped[Decimal] = mapped_column(
        Numeric(16, 2), default=Decimal("0"), nullable=False
    )
    jumlah_kwitansi: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    kelengkapan_lampiran: Mapped[str] = mapped_column(String(40), default="Lengkap", nullable=False)
    irban_id: Mapped[str | None] = mapped_column(String(30), index=True, nullable=True)
    status_verifikasi: Mapped[str] = mapped_column(
        String(30), index=True, default="Menunggu Reviu", nullable=False
    )
    catatan_auditor: Mapped[str | None] = mapped_column(Text, nullable=True)


class JdihDokumen(OperationalBaseMixin, EaurelBase):
    """JDIH Pengawasan — sumber regulasi & calon knowledge base RAG tahap 2."""

    __tablename__ = "jdih_dokumen"

    nomor_peraturan: Mapped[str] = mapped_column(
        String(120), unique=True, index=True, nullable=False
    )
    judul: Mapped[str] = mapped_column(String(300), nullable=False)
    jenis: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    tahun: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    ringkasan: Mapped[str | None] = mapped_column(Text, nullable=True)
    file_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    status_berlaku: Mapped[str] = mapped_column(String(30), default="Berlaku", nullable=False)


class AuditAiHasil(OperationalBaseMixin, EaurelBase):
    """Hasil Audit Awal Otomatis (Hybrid: Rule Engine + Direct Gemini).

    Selalu berstatus awal DRAFT_AI dan wajib direviu auditor manusia
    sebelum dijadikan catatan kerja.
    """

    __tablename__ = "audit_ai_hasil"

    spj_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("pengawasan_spj.id", ondelete="SET NULL"), nullable=True
    )
    judul_dokumen: Mapped[str] = mapped_column(String(255), nullable=False)
    sumber_analisis: Mapped[str] = mapped_column(
        String(40), default="RULE_ENGINE+FALLBACK", nullable=False
    )
    ringkasan_dokumen: Mapped[str] = mapped_column(Text, nullable=False)
    indikasi_risiko: Mapped[str] = mapped_column(String(20), index=True, nullable=False)
    rule_findings_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    potensi_ketidaksesuaian_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    saran_pengujian_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    status_reviu: Mapped[str] = mapped_column(
        String(30), index=True, default="DRAFT_AI", nullable=False
    )
    catatan_reviewer: Mapped[str | None] = mapped_column(Text, nullable=True)
    reviewed_by: Mapped[str | None] = mapped_column(String(64), nullable=True)


class DesaPengawasan(OperationalBaseMixin, EaurelBase):
    """SIMPEL DESA — peta risiko Dana Desa dan ADD, satu baris per desa per tahun."""

    __tablename__ = "desa_pengawasan"
    __table_args__ = (UniqueConstraint("tahun", "kecamatan", "desa", name="uq_desa_per_tahun"),)

    tahun: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    kecamatan: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    desa: Mapped[str] = mapped_column(String(120), nullable=False)
    pagu_dana_desa: Mapped[Decimal] = mapped_column(Numeric(16, 2), nullable=False)
    pagu_add: Mapped[Decimal] = mapped_column(Numeric(16, 2), nullable=False)
    realisasi: Mapped[Decimal] = mapped_column(Numeric(16, 2), nullable=False)
    spj_terlambat: Mapped[bool] = mapped_column(Boolean, nullable=False)
    temuan_berulang: Mapped[bool] = mapped_column(Boolean, nullable=False)
    tindak_lanjut_tertunggak: Mapped[bool] = mapped_column(Boolean, nullable=False)
    ada_pengaduan: Mapped[bool] = mapped_column(Boolean, nullable=False)
    aparatur_baru: Mapped[bool] = mapped_column(Boolean, nullable=False)
    irban_id: Mapped[str | None] = mapped_column(String(30), index=True, nullable=True)
    status_pengawasan: Mapped[str] = mapped_column(String(30), nullable=False)
    catatan: Mapped[str | None] = mapped_column(Text, nullable=True)

    @property
    def skor_risiko(self) -> int:
        """Jumlah tanda risiko yang terpenuhi (0–6)."""
        return sum(
            (
                self.spj_terlambat,
                self.temuan_berulang,
                self.tindak_lanjut_tertunggak,
                self.ada_pengaduan,
                self.aparatur_baru,
                self.realisasi > self.pagu_dana_desa + self.pagu_add,
            )
        )

    @property
    def risiko(self) -> str:
        if self.skor_risiko >= 4:
            return "Tinggi"
        return "Sedang" if self.skor_risiko >= 2 else "Rendah"


class PencegahanKegiatan(OperationalBaseMixin, EaurelBase):
    """Kegiatan dan hasil program pencegahan (MCSP, SPI, UPG, SAKIP, dan lainnya)."""

    __tablename__ = "pencegahan_kegiatan"

    tahun: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    program: Mapped[str] = mapped_column(String(30), index=True, nullable=False)
    kegiatan: Mapped[str] = mapped_column(String(255), nullable=False)
    opd_nama: Mapped[str | None] = mapped_column(String(200), nullable=True)
    penanggung_jawab: Mapped[str] = mapped_column(String(150), nullable=False)
    tenggat: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(30), nullable=False)
    capaian: Mapped[int] = mapped_column(Integer, nullable=False)
    hasil: Mapped[str | None] = mapped_column(String(60), nullable=True)
    tautan_bukti: Mapped[str | None] = mapped_column(String(500), nullable=True)
    catatan: Mapped[str | None] = mapped_column(Text, nullable=True)


class KebutuhanPengawasan(OperationalBaseMixin, EaurelBase):
    """Perencanaan Kebutuhan — usulan sumber daya untuk menjalankan pengawasan setahun."""

    __tablename__ = "kebutuhan_pengawasan"

    tahun: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    kategori: Mapped[str] = mapped_column(String(40), nullable=False)
    uraian: Mapped[str] = mapped_column(String(255), nullable=False)
    pkpt_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("pkpt_kegiatan.id", ondelete="SET NULL"), nullable=True
    )
    jumlah: Mapped[int] = mapped_column(Integer, nullable=False)
    satuan: Mapped[str] = mapped_column(String(30), nullable=False)
    harga_satuan: Mapped[Decimal] = mapped_column(Numeric(16, 2), nullable=False)
    prioritas: Mapped[str] = mapped_column(String(20), nullable=False)
    status: Mapped[str] = mapped_column(String(20), index=True, nullable=False)
    irban_id: Mapped[str | None] = mapped_column(String(30), index=True, nullable=True)
    catatan: Mapped[str | None] = mapped_column(Text, nullable=True)

    @property
    def total(self) -> Decimal:
        return self.jumlah * self.harga_satuan
