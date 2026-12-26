import { fetchWithFallback } from "@/lib/api_fallback";
import type {
  AnalisisTemuanSummary,
  BestiStats,
  DashboardSummary,
  LaporanBerkalaSummary,
  RingkasanPkpt,
  SipatuhSummary,
  StatusLaporan,
  Sumber,
  TriwulanItem,
} from "./types";

const TAHUN = 2026;

const contoh = <T>(data: T): Sumber<T> => ({
  status: "terhubung",
  pesan: "Data contoh, bukan hasil integrasi.",
  data,
});

const MOCK_PKPT: RingkasanPkpt = {
  total: 24,
  anggaran: 4_040_000_000,
  hari_orang: 5884,
  rata_realisasi: 64,
  per_jenis: [
    { label: "Audit Ketaatan", jumlah: 6 },
    { label: "Reviu", jumlah: 5 },
    { label: "Monitoring", jumlah: 5 },
    { label: "Audit Kinerja", jumlah: 3 },
    { label: "Probity Audit", jumlah: 3 },
    { label: "Audit Investigasi", jumlah: 2 },
  ],
  per_status: [
    { label: "Berjalan", jumlah: 12 },
    { label: "Terjadwal", jumlah: 6 },
    { label: "Selesai", jumlah: 5 },
    { label: "Terlambat", jumlah: 1 },
  ],
};

const MOCK_SIPATUH: Sumber<SipatuhSummary> = contoh({
  tahun: TAHUN,
  metrics: {
    total_lhp: 42,
    lhp_open: 15,
    lhp_closed: 27,
    total_temuan: 59,
    total_rekomendasi: 186,
    rekomendasi_selesai: 146,
    rekomendasi_belum_selesai: 40,
    persentase_selesai: 78.49,
    total_nilai_temuan: 1_250_000_000,
    total_nilai_rekomendasi: 980_000_000,
    total_nilai_setor: 610_000_000,
    sisa_nilai_rekomendasi: 370_000_000,
  },
  status_breakdown: [
    { nama: "Sesuai", kategori: "SELESAI", count: 142 },
    { nama: "Belum Sesuai", kategori: "BELUM_SELESAI", count: 28 },
    { nama: "Belum Ditindaklanjuti", kategori: "BELUM_SELESAI", count: 12 },
    { nama: "Tidak Dapat Ditindaklanjuti", kategori: "SELESAI", count: 4 },
  ],
  opd_breakdown: [
    {
      nama_opd: "Contoh OPD A",
      irban_nama: "Inspektur Pembantu Wilayah I",
      total_lhp: 6,
      total_temuan: 14,
      total_rekomendasi: 40,
      selesai: 25,
      belum_selesai: 15,
      persen_selesai: 62.5,
      sisa_rekomendasi: 150_000_000,
    },
    {
      nama_opd: "Contoh OPD B",
      irban_nama: "Inspektur Pembantu Wilayah II",
      total_lhp: 4,
      total_temuan: 9,
      total_rekomendasi: 30,
      selesai: 21,
      belum_selesai: 9,
      persen_selesai: 70,
      sisa_rekomendasi: 90_000_000,
    },
  ],
});

const MOCK_BESTI: Sumber<BestiStats> = contoh({
  surat_terbit: 38,
  entitas_terpantau: 120,
  temuan_tuntas: 54,
  total_permohonan: 47,
  rata_rata_sla_jam: 18.5,
});

export function getDashboardSummary() {
  return fetchWithFallback<DashboardSummary>("/dashboard/summary", undefined, () => ({
    tahun: TAHUN,
    pkpt: MOCK_PKPT,
    tren_pkpt: [12, 21, 30, 44, 53, 64].map((persen, i) => ({ bulan: i + 1, persen })),
    draft_ai: 7,
    penyerapan_spj: [
      { periode: "2026-01", pagu: 100, realisasi: 62, persen: 62 },
      { periode: "2026-02", pagu: 100, realisasi: 71, persen: 71 },
      { periode: "2026-03", pagu: 100, realisasi: 78, persen: 78 },
      { periode: "2026-04", pagu: 100, realisasi: 91, persen: 91 },
      { periode: "2026-05", pagu: 100, realisasi: 88, persen: 88 },
    ],
    aktivitas: [
      {
        id: "act-1",
        judul: "Contoh: Audit awal SPJ Triwulan II Dinas Kesehatan",
        sumber: "Audit AI",
        waktu: "2026-06-12T02:00:00Z",
        status: "DRAFT_AI",
      },
      {
        id: "act-2",
        judul: "Contoh: Surat Tugas ST-700/118/2026 Probity Audit",
        sumber: "e-Aurel",
        waktu: "2026-06-10T01:00:00Z",
        status: "Berjalan",
      },
    ],
    sipatuh: MOCK_SIPATUH,
    besti: MOCK_BESTI,
  }));
}

const DRAF = {
  status: "Draf" as const,
  disampaikan_pada: null,
  disampaikan_oleh: null,
  berubah: false,
};

export function ubahStatusLaporan(tahun: number, triwulan: number, status: StatusLaporan) {
  return fetchWithFallback<TriwulanItem>(
    `/laporan-berkala/${tahun}/${triwulan}/status`,
    { method: "PUT", body: JSON.stringify({ status }) },
    () => {
      throw new Error("Status laporan tidak bisa diubah di mode contoh.");
    },
  );
}

export function getLaporanBerkala(tahun: number) {
  const path = `/laporan-berkala/summary?tahun=${tahun}`;
  return fetchWithFallback<LaporanBerkalaSummary>(path, undefined, () => ({
    tahun,
    pkpt: MOCK_PKPT,
    triwulan: [
      { triwulan: 1, surat_tugas: 9, spj: 96, pagu: 4_200_000_000, realisasi: 3_100_000_000, ...DRAF },
      { triwulan: 2, surat_tugas: 12, spj: 101, pagu: 5_000_000_000, realisasi: 4_300_000_000, ...DRAF },
      { triwulan: 3, surat_tugas: 0, spj: 0, pagu: 0, realisasi: 0, ...DRAF },
      { triwulan: 4, surat_tugas: 0, spj: 0, pagu: 0, realisasi: 0, ...DRAF },
    ],
    sipatuh: MOCK_SIPATUH,
    besti: MOCK_BESTI,
  }));
}

export function getAnalisisTemuan() {
  return fetchWithFallback<AnalisisTemuanSummary>("/analisis-temuan/summary", undefined, () => ({
    tahun: TAHUN,
    sipatuh: MOCK_SIPATUH,
  }));
}
