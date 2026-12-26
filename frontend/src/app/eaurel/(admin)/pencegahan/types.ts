export const PROGRAM = [
  { kode: "MCSP", desc: "Skor pencegahan korupsi daerah dari KPK" },
  { kode: "SPI", desc: "Survei Penilaian Integritas KPK" },
  { kode: "UPG", desc: "Pengendalian gratifikasi dan pelaporan hadiah" },
  { kode: "SAKIP", desc: "Evaluasi akuntabilitas kinerja instansi" },
  { kode: "SPIP", desc: "Maturitas sistem pengendalian intern" },
  { kode: "Manajemen Risiko", desc: "Pengelolaan risiko di OPD binaan" },
  { kode: "Konsultasi OPD", desc: "Tanya jawab regulasi dan asistensi" },
  { kode: "Logbook UKPBJ", desc: "Catatan kontak tidak resmi pengadaan" },
] as const;

export const STATUS_KEGIATAN = ["Direncanakan", "Berjalan", "Terkendala", "Selesai"] as const;

export interface KegiatanInput {
  tahun: number;
  program: string;
  kegiatan: string;
  opd_nama: string | null;
  penanggung_jawab: string;
  tenggat: string | null;
  status: string;
  capaian: number;
  hasil: string | null;
  tautan_bukti: string | null;
  catatan: string | null;
}

export interface KegiatanItem extends KegiatanInput {
  id: string;
}

/** Tenggat berupa YYYY-MM-DD, jadi cukup dibandingkan dengan tanggal lokal hari ini. */
export function lewatTenggat(k: KegiatanInput): boolean {
  if (!k.tenggat || k.status === "Selesai") return false;
  return k.tenggat < new Date().toLocaleDateString("en-CA");
}
