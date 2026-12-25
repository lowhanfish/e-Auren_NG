export const JENIS_JDIH = [
  "Undang-Undang",
  "Peraturan Pemerintah",
  "Permendagri",
  "Peraturan Bupati",
  "Keputusan Bupati",
  "Standar",
] as const;

export interface JdihItem {
  id: string;
  nomor_peraturan: string;
  judul: string;
  jenis: string;
  tahun: number;
  ringkasan: string | null;
  file_url: string | null;
  status_berlaku: string;
}

export type JdihInput = Omit<JdihItem, "id">;
