export const STATUS_ST = ["Diterbitkan", "Berjalan", "Selesai", "Dibatalkan"] as const;

export interface AgendaStItem {
  id: string;
  nomor_st: string;
  pkpt_id: string | null;
  judul_penugasan: string;
  objek_pemeriksaan: string;
  irban_id: string | null;
  tanggal_st: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  ketua_tim: string;
  susunan_tim: string[];
  status: string;
}

export type AgendaStInput = Omit<AgendaStItem, "id">;
