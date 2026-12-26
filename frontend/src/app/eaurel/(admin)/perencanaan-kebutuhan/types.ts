export const KATEGORI = [
  "Personel",
  "Pelatihan",
  "Perjalanan Dinas",
  "Sarana dan Prasarana",
  "Jasa dan Tenaga Ahli",
  "Lainnya",
] as const;

export const PRIORITAS = ["Tinggi", "Sedang", "Rendah"] as const;
export const STATUS_KEBUTUHAN = ["Diusulkan", "Disetujui", "Ditolak", "Terpenuhi"] as const;

export type StatusKebutuhan = (typeof STATUS_KEBUTUHAN)[number];

export interface KebutuhanInput {
  tahun: number;
  kategori: string;
  uraian: string;
  pkpt_id: string | null;
  jumlah: number;
  satuan: string;
  harga_satuan: number;
  prioritas: (typeof PRIORITAS)[number];
  status: StatusKebutuhan;
  irban_id: string | null;
  catatan: string | null;
}

export interface KebutuhanItem extends KebutuhanInput {
  id: string;
  total: number;
}
