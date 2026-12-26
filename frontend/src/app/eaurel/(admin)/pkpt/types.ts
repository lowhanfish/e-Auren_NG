export type JenisPengawasan =
  | "Audit Kinerja"
  | "Audit Ketaatan"
  | "Reviu"
  | "Probity Audit"
  | "Audit Investigasi"
  | "Monitoring"
  | "Asistensi";

export type LevelRisiko = "Tinggi" | "Sedang" | "Rendah";
export type StatusPkpt = "Berjalan" | "Selesai" | "Terlambat" | "Terjadwal";

export interface PkptItem {
  id: string;
  tahun: number;
  kegiatan: string;
  jenis: JenisPengawasan;
  objek: string;
  jadwal: string;
  hariOrang: number;
  anggaran: number;
  pelaksana: string;
  irban_id: string | null;
  risiko: LevelRisiko;
  realisasi: number;
  status: StatusPkpt;
}

export type PkptInput = Omit<PkptItem, "id">;
