export type StatusSumber =
  | "terhubung"
  | "belum_dikonfigurasi"
  | "ditolak"
  | "tidak_ditemukan"
  | "tidak_terjangkau"
  | "respons_tidak_valid";

export interface Sumber<T> {
  status: StatusSumber;
  pesan: string;
  data: T | null;
}

export interface SipatuhSummary {
  tahun: number;
  metrics: {
    total_lhp: number;
    lhp_open: number;
    lhp_closed: number;
    total_temuan: number;
    total_rekomendasi: number;
    rekomendasi_selesai: number;
    rekomendasi_belum_selesai: number;
    persentase_selesai: number;
    total_nilai_temuan: number;
    total_nilai_rekomendasi: number;
    total_nilai_setor: number;
    sisa_nilai_rekomendasi: number;
  };
  status_breakdown: { nama: string; kategori: string; count: number }[];
  opd_breakdown: {
    nama_opd: string;
    irban_nama: string;
    total_lhp: number;
    total_temuan: number;
    total_rekomendasi: number;
    selesai: number;
    belum_selesai: number;
    persen_selesai: number;
    sisa_rekomendasi: number;
  }[];
}

export interface BestiStats {
  surat_terbit: number;
  entitas_terpantau: number;
  temuan_tuntas: number;
  total_permohonan: number;
  rata_rata_sla_jam: number | null;
}

export interface JumlahItem {
  label: string;
  jumlah: number;
}

export interface RingkasanPkpt {
  total: number;
  anggaran: number;
  hari_orang: number;
  rata_realisasi: number;
  per_jenis: JumlahItem[];
  per_status: JumlahItem[];
}

export interface DashboardSummary {
  tahun: number;
  pkpt: RingkasanPkpt;
  tren_pkpt: { bulan: number; persen: number }[];
  draft_ai: number;
  penyerapan_spj: { periode: string; pagu: number; realisasi: number; persen: number }[];
  aktivitas: { id: string; judul: string; sumber: string; waktu: string; status: string }[];
  sipatuh: Sumber<SipatuhSummary>;
  besti: Sumber<BestiStats>;
}

export type StatusLaporan = "Draf" | "Siap Kirim" | "Disampaikan";

export interface TriwulanItem {
  triwulan: number;
  surat_tugas: number;
  spj: number;
  pagu: number;
  realisasi: number;
  status: StatusLaporan;
  disampaikan_pada: string | null;
  disampaikan_oleh: string | null;
  berubah: boolean;
}

export interface LaporanBerkalaSummary {
  tahun: number;
  pkpt: RingkasanPkpt;
  triwulan: TriwulanItem[];
  sipatuh: Sumber<SipatuhSummary>;
  besti: Sumber<BestiStats>;
}

export interface AnalisisTemuanSummary {
  tahun: number;
  sipatuh: Sumber<SipatuhSummary>;
}
