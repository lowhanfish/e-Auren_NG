import { fetchWithFallback } from "@/lib/api_fallback";
import type { SpjInput, SpjItem } from "../types";

let MOCK_SPJ: SpjItem[] = [
  {
    id: "spj-1",
    periode_bulan: "2026-05",
    opd_nama: "Dinas Kesehatan",
    nomor_spj: "SPJ/DINKES/05/2026",
    nilai_pagu: 450_000_000,
    nilai_realisasi: 412_500_000,
    jumlah_kwitansi: 38,
    kelengkapan_lampiran: "Belum Lengkap",
    irban_id: "irban-1",
    status_verifikasi: "Direviu",
    catatan_auditor: null,
  },
  {
    id: "spj-2",
    periode_bulan: "2026-05",
    opd_nama: "Dinas PUPR",
    nomor_spj: "SPJ/PUPR/05/2026",
    nilai_pagu: 1_300_000_000,
    nilai_realisasi: 1_280_000_000,
    jumlah_kwitansi: 24,
    kelengkapan_lampiran: "Lengkap",
    irban_id: "irban-2",
    status_verifikasi: "Menunggu Reviu",
    catatan_auditor: null,
  },
  {
    id: "spj-3",
    periode_bulan: "2026-04",
    opd_nama: "Dinas Pendidikan",
    nomor_spj: "SPJ/DISDIK/04/2026",
    nilai_pagu: 700_000_000,
    nilai_realisasi: 640_000_000,
    jumlah_kwitansi: 51,
    kelengkapan_lampiran: "Lengkap",
    irban_id: "irban-3",
    status_verifikasi: "Selesai",
    catatan_auditor: null,
  },
];

export function listSpj() {
  return fetchWithFallback<SpjItem[]>("/pengawasan-spj?limit=200", undefined, () => [...MOCK_SPJ]);
}

export function createSpj(input: SpjInput) {
  return fetchWithFallback<SpjItem>(
    "/pengawasan-spj",
    { method: "POST", body: JSON.stringify(input) },
    () => {
      const item = { ...input, id: `spj-${Date.now()}` };
      MOCK_SPJ = [item, ...MOCK_SPJ];
      return item;
    },
  );
}

export function updateSpj(id: string, input: SpjInput) {
  return fetchWithFallback<SpjItem>(
    `/pengawasan-spj/${id}`,
    { method: "PUT", body: JSON.stringify(input) },
    () => {
      const updated = { ...input, id };
      MOCK_SPJ = MOCK_SPJ.map((s) => (s.id === id ? updated : s));
      return updated;
    },
  );
}
