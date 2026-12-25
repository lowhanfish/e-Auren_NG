from datetime import date
from decimal import Decimal

from sqlalchemy import Date, ForeignKey, Integer, Numeric, String, Text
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
