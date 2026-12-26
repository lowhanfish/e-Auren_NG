export const KECAMATAN = [
  "Andoolo",
  "Andoolo Barat",
  "Angata",
  "Baito",
  "Basala",
  "Benua",
  "Buke",
  "Kolono",
  "Kolono Timur",
  "Konda",
  "Laeya",
  "Lainea",
  "Lalembuu",
  "Landono",
  "Laonti",
  "Moramo",
  "Moramo Utara",
  "Mowila",
  "Palangga",
  "Palangga Selatan",
  "Ranomeeto",
  "Ranomeeto Barat",
  "Sabulakoa",
  "Tinanggea",
  "Wolasi",
] as const;

export const STATUS_PENGAWASAN = [
  "Belum Dijadwalkan",
  "Dijadwalkan",
  "Berjalan",
  "Selesai",
] as const;

/** Tanda risiko yang dicentang petugas; realisasi di atas pagu dihitung otomatis. */
export const TANDA_RISIKO = [
  { key: "spj_terlambat", label: "SPJ terlambat atau belum lengkap" },
  { key: "temuan_berulang", label: "Ada temuan berulang" },
  { key: "tindak_lanjut_tertunggak", label: "Tindak lanjut temuan belum selesai" },
  { key: "ada_pengaduan", label: "Ada pengaduan masyarakat" },
  { key: "aparatur_baru", label: "Kepala desa atau bendahara baru" },
] as const;

type Tanda = Record<(typeof TANDA_RISIKO)[number]["key"], boolean>;

export interface DesaInput extends Tanda {
  tahun: number;
  kecamatan: string;
  desa: string;
  pagu_dana_desa: number;
  pagu_add: number;
  realisasi: number;
  irban_id: string | null;
  status_pengawasan: string;
  catatan: string | null;
}

export type Risiko = "Tinggi" | "Sedang" | "Rendah";

export interface DesaItem extends DesaInput {
  id: string;
  skor_risiko: number;
  risiko: Risiko;
}

export const melebihiPagu = (d: DesaInput) => d.realisasi > d.pagu_dana_desa + d.pagu_add;

/** Aturan yang sama dengan backend (`DesaPengawasan.skor_risiko`), untuk pratinjau di formulir. */
export function hitungRisiko(d: DesaInput): { skor_risiko: number; risiko: Risiko } {
  const skor = TANDA_RISIKO.filter((t) => d[t.key]).length + (melebihiPagu(d) ? 1 : 0);
  return { skor_risiko: skor, risiko: skor >= 4 ? "Tinggi" : skor >= 2 ? "Sedang" : "Rendah" };
}

export const alasanRisiko = (d: DesaInput) => [
  ...TANDA_RISIKO.filter((t) => d[t.key]).map((t) => t.label),
  ...(melebihiPagu(d) ? ["Realisasi melebihi pagu"] : []),
];
