import { fetchWithFallback } from "@/lib/api_fallback";
import type { PkptInput, PkptItem } from "../types";

let MOCK_PKPT: PkptItem[] = [
  {
    id: "pkpt-1",
    tahun: 2026,
    kegiatan: "Audit kinerja 10 OPD",
    jenis: "Audit Kinerja",
    objek: "10 OPD",
    jadwal: "Mei–Jun",
    hariOrang: 860,
    anggaran: 198_000_000,
    pelaksana: "Irban 1–4",
    irban_id: null,
    risiko: "Tinggi",
    realisasi: 65,
    status: "Berjalan",
  },
  {
    id: "pkpt-2",
    tahun: 2026,
    kegiatan: "Audit pengelolaan dana BOSP",
    jenis: "Audit Ketaatan",
    objek: "Sekolah SD/SMP 25 kecamatan",
    jadwal: "Agu–Sep",
    hariOrang: 72,
    anggaran: 353_530_000,
    pelaksana: "Irban 1–4",
    irban_id: null,
    risiko: "Tinggi",
    realisasi: 0,
    status: "Terjadwal",
  },
  {
    id: "pkpt-3",
    tahun: 2026,
    kegiatan: "Audit pengelolaan keuangan OPD",
    jenis: "Audit Ketaatan",
    objek: "36 OPD",
    jadwal: "Agu–Sep",
    hariOrang: 42,
    anggaran: 269_250_000,
    pelaksana: "Irban 1–4, Irves",
    irban_id: null,
    risiko: "Tinggi",
    realisasi: 40,
    status: "Berjalan",
  },
  {
    id: "pkpt-4",
    tahun: 2026,
    kegiatan: "Audit pengelolaan dana BOK/JKN",
    jenis: "Audit Ketaatan",
    objek: "25 Puskesmas",
    jadwal: "Agu–Sep",
    hariOrang: 62,
    anggaran: 280_920_000,
    pelaksana: "Irban 1–4",
    irban_id: null,
    risiko: "Sedang",
    realisasi: 20,
    status: "Berjalan",
  },
  {
    id: "pkpt-5",
    tahun: 2026,
    kegiatan: "Reviu perencanaan dan kinerja (15 reviu)",
    jenis: "Reviu",
    objek: "Bappeda, BKAD, BKPSDM, OPD",
    jadwal: "Jan–Des",
    hariOrang: 405,
    anggaran: 62_992_200,
    pelaksana: "Irban 1–4, Irves",
    irban_id: null,
    risiko: "Sedang",
    realisasi: 80,
    status: "Berjalan",
  },
  {
    id: "pkpt-6",
    tahun: 2026,
    kegiatan: "Probity audit 5 proyek strategis",
    jenis: "Probity Audit",
    objek: "5 proyek strategis",
    jadwal: "Jan–Des",
    hariOrang: 650,
    anggaran: 517_099_600,
    pelaksana: "Irban 1–4, Irves",
    irban_id: null,
    risiko: "Tinggi",
    realisasi: 100,
    status: "Selesai",
  },
  {
    id: "pkpt-7",
    tahun: 2026,
    kegiatan: "Monev tindak lanjut temuan",
    jenis: "Monitoring",
    objek: "Pemerintah daerah",
    jadwal: "Jan–Des",
    hariOrang: 62,
    anggaran: 390_449_800,
    pelaksana: "Sekretariat",
    irban_id: null,
    risiko: "Sedang",
    realisasi: 92,
    status: "Berjalan",
  },
  {
    id: "pkpt-8",
    tahun: 2026,
    kegiatan: "Audit Dana Desa dan ADD",
    jenis: "Audit Ketaatan",
    objek: "25 kecamatan",
    jadwal: "Jul–Agu",
    hariOrang: 106,
    anggaran: 578_030_000,
    pelaksana: "Irban 1–4",
    irban_id: null,
    risiko: "Tinggi",
    realisasi: 10,
    status: "Terlambat",
  },
];

export function listPkpt(tahun: number) {
  return fetchWithFallback<PkptItem[]>(`/pkpt?tahun=${tahun}&limit=200`, undefined, () =>
    MOCK_PKPT.filter((p) => p.tahun === tahun),
  );
}

/** Pilihan rujukan untuk modul lain, termasuk kegiatan lintas Irban. */
export function listPkptRujukan(tahun: number) {
  return fetchWithFallback<PkptItem[]>(
    `/pkpt?tahun=${tahun}&limit=200&dengan_bersama=true`,
    undefined,
    () => MOCK_PKPT.filter((p) => p.tahun === tahun),
  );
}

export function createPkpt(input: PkptInput) {
  return fetchWithFallback<PkptItem>(
    "/pkpt",
    { method: "POST", body: JSON.stringify(input) },
    () => {
      const item: PkptItem = { ...input, id: `pkpt-${Date.now()}` };
      MOCK_PKPT = [item, ...MOCK_PKPT];
      return item;
    },
  );
}

export function updatePkpt(id: string, input: PkptInput) {
  return fetchWithFallback<PkptItem>(
    `/pkpt/${id}`,
    { method: "PUT", body: JSON.stringify(input) },
    () => {
      const updated: PkptItem = { ...input, id };
      MOCK_PKPT = MOCK_PKPT.map((p) => (p.id === id ? updated : p));
      return updated;
    },
  );
}

export function deletePkpt(id: string) {
  return fetchWithFallback<{ deleted: boolean }>(`/pkpt/${id}`, { method: "DELETE" }, () => {
    MOCK_PKPT = MOCK_PKPT.filter((p) => p.id !== id);
    return { deleted: true };
  });
}
