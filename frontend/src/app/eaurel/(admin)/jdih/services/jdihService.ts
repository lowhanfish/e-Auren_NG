import { fetchWithFallback } from "@/lib/api_fallback";
import type { JdihInput, JdihItem } from "../types";

const contoh = (
  id: string,
  nomor_peraturan: string,
  judul: string,
  jenis: string,
  tahun: number,
): JdihItem => ({
  id,
  nomor_peraturan,
  judul,
  jenis,
  tahun,
  ringkasan: null,
  file_url: null,
  status_berlaku: "Berlaku",
});

let MOCK_JDIH: JdihItem[] = [
  contoh(
    "jdih-1",
    "Kepbup No. 700.1/549/2026",
    "Program Kerja Pengawasan Tahunan (PKPT) 2026",
    "Keputusan Bupati",
    2026,
  ),
  contoh(
    "jdih-2",
    "Perbup No. 1 Tahun 2012",
    "Pedoman Tindak Lanjut Hasil Pemeriksaan (Batas 60 Hari)",
    "Peraturan Bupati",
    2012,
  ),
  contoh(
    "jdih-3",
    "PP No. 60 Tahun 2008",
    "Sistem Pengendalian Intern Pemerintah (SPIP)",
    "Peraturan Pemerintah",
    2008,
  ),
];

export function listJdih() {
  return fetchWithFallback<JdihItem[]>("/jdih?limit=200", undefined, () => [...MOCK_JDIH]);
}

export function createJdih(input: JdihInput) {
  return fetchWithFallback<JdihItem>(
    "/jdih",
    { method: "POST", body: JSON.stringify(input) },
    () => {
      const item = { ...input, id: `jdih-${Date.now()}` };
      MOCK_JDIH = [item, ...MOCK_JDIH];
      return item;
    },
  );
}

export function deleteJdih(id: string) {
  return fetchWithFallback<{ id: string; deleted: boolean }>(
    `/jdih/${id}`,
    { method: "DELETE" },
    () => {
      MOCK_JDIH = MOCK_JDIH.filter((d) => d.id !== id);
      return { id, deleted: true };
    },
  );
}
