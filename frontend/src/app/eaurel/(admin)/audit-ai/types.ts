export type StatusReviu =
  | "DRAFT_AI"
  | "DITERIMA_AUDITOR"
  | "DITOLAK_AUDITOR"
  | "PERLU_KLARIFIKASI";
export type KeputusanReviu = Exclude<StatusReviu, "DRAFT_AI">;

export interface RuleFinding {
  kode: string;
  kategori: string;
  level: string;
  pesan: string;
}

export interface Ketidaksesuaian {
  uraian?: string;
  rujukan?: string;
  kategori?: string;
}

export interface AuditAiItem {
  id: string;
  spj_id: string | null;
  judul_dokumen: string;
  sumber_analisis: string;
  ringkasan_dokumen: string;
  indikasi_risiko: string;
  rule_findings: RuleFinding[];
  potensi_ketidaksesuaian: Ketidaksesuaian[];
  saran_pengujian_lanjutan: string[];
  status_reviu: StatusReviu;
  catatan_reviewer: string | null;
  reviewed_by: string | null;
}

export interface AnalyzeInput {
  spj_id: string | null;
  judul_dokumen: string;
  teks_dokumen: string;
  nilai_pagu: number;
  nilai_realisasi: number;
  jumlah_kwitansi: number;
  lampiran_wajib: string[];
  nomor_kwitansi_list: string[];
}

export interface ReviewInput {
  status_reviu: KeputusanReviu;
  catatan_reviewer: string | null;
}
