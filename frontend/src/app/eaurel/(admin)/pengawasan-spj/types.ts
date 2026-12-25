export const STATUS_SPJ = ["Menunggu Reviu", "Direviu", "Perlu Perbaikan", "Selesai"] as const;
export const KELENGKAPAN_SPJ = ["Lengkap", "Belum Lengkap"] as const;

export interface SpjItem {
  id: string;
  periode_bulan: string;
  opd_nama: string;
  nomor_spj: string;
  nilai_pagu: number;
  nilai_realisasi: number;
  jumlah_kwitansi: number;
  kelengkapan_lampiran: string;
  irban_id: string | null;
  status_verifikasi: string;
  catatan_auditor: string | null;
}

export type SpjInput = Omit<SpjItem, "id">;
