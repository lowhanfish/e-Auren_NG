import { fetchWithFallback } from "@/lib/api_fallback";
import type { AnalyzeInput, AuditAiItem, ReviewInput, RuleFinding } from "../types";

let MOCK_HASIL: AuditAiItem[] = [
  {
    id: "ai-1",
    spj_id: "spj-1",
    judul_dokumen: "Contoh: SPJ Triwulan II Dinas Kesehatan",
    sumber_analisis: "CONTOH",
    ringkasan_dokumen: "Contoh tampilan hasil telaah. Bukan hasil analisis dokumen sebenarnya.",
    indikasi_risiko: "sedang",
    rule_findings: [],
    potensi_ketidaksesuaian: [
      {
        kategori: "Kelengkapan",
        uraian: "Dua kuitansi perjalanan dinas belum melampirkan surat perintah tugas.",
        rujukan: "RULE-004",
      },
    ],
    saran_pengujian_lanjutan: ["Konfirmasi ke bendahara pengeluaran dan minta lampiran pendukung."],
    status_reviu: "DRAFT_AI",
    catatan_reviewer: null,
    reviewed_by: null,
  },
];

/**
 * Saat offline hanya pemeriksaan aturan yang bisa dihitung di browser (padanan
 * rule_engine.py). Tidak ada temuan karangan untuk dokumen yang diisi pengguna.
 */
function analisisLokal(input: AnalyzeInput): AuditAiItem {
  const findings: RuleFinding[] = [];
  if (input.nilai_pagu > 0 && input.nilai_realisasi > input.nilai_pagu) {
    findings.push({
      kode: "RULE-001",
      kategori: "Anggaran",
      level: "tinggi",
      pesan: "Realisasi melebihi pagu.",
    });
  }
  if (input.nilai_realisasi > 0 && input.jumlah_kwitansi === 0) {
    findings.push({
      kode: "RULE-002",
      kategori: "Bukti Pengeluaran",
      level: "tinggi",
      pesan: "Terdapat nilai realisasi namun jumlah kwitansi tercatat 0.",
    });
  }
  const nomor = input.nomor_kwitansi_list.map((n) => n.toUpperCase());
  const duplikat = [...new Set(nomor.filter((n, i) => nomor.indexOf(n) !== i))];
  if (duplikat.length > 0) {
    findings.push({
      kode: "RULE-003",
      kategori: "Duplikasi",
      level: "tinggi",
      pesan: `Terdeteksi duplikasi nomor kwitansi: ${duplikat.join(", ")}.`,
    });
  }
  const kurang = ["KAK", "SPJ", "SSP"].filter((l) => !input.lampiran_wajib.includes(l));
  if (kurang.length > 0) {
    findings.push({
      kode: "RULE-004",
      kategori: "Kelengkapan",
      level: "sedang",
      pesan: `Lampiran wajib belum lengkap: ${kurang.join(", ")}.`,
    });
  }
  const levels = findings.map((f) => f.level);
  return {
    id: `ai-${Date.now()}`,
    spj_id: input.spj_id,
    judul_dokumen: input.judul_dokumen,
    sumber_analisis: "ATURAN LOKAL (OFFLINE)",
    ringkasan_dokumen:
      "Backend tidak terjangkau. Hanya pemeriksaan aturan dasar yang dijalankan di browser; isi dokumen belum ditelaah.",
    indikasi_risiko: levels.includes("tinggi")
      ? "tinggi"
      : levels.includes("sedang")
        ? "sedang"
        : "rendah",
    rule_findings: findings,
    potensi_ketidaksesuaian: findings.map((f) => ({
      uraian: f.pesan,
      rujukan: f.kode,
      kategori: f.kategori,
    })),
    saran_pengujian_lanjutan: ["Ulangi analisis setelah backend kembali tersedia."],
    status_reviu: "DRAFT_AI",
    catatan_reviewer: null,
    reviewed_by: null,
  };
}

export function listAuditAi() {
  return fetchWithFallback<AuditAiItem[]>("/audit-ai?limit=200", undefined, () => [
    ...MOCK_HASIL,
  ]);
}

export function analyzeDokumen(input: AnalyzeInput) {
  return fetchWithFallback<AuditAiItem>(
    "/audit-ai/analyze",
    { method: "POST", body: JSON.stringify(input) },
    () => {
      const item = analisisLokal(input);
      MOCK_HASIL = [item, ...MOCK_HASIL];
      return item;
    },
  );
}

export function reviewAuditAi(id: string, input: ReviewInput) {
  return fetchWithFallback<AuditAiItem>(
    `/audit-ai/${id}/review`,
    { method: "PATCH", body: JSON.stringify(input) },
    () => {
      const current = MOCK_HASIL.find((h) => h.id === id);
      if (!current) throw new Error("Backend tidak terjangkau. Reviu belum tersimpan.");
      const updated = { ...current, ...input };
      MOCK_HASIL = MOCK_HASIL.map((h) => (h.id === id ? updated : h));
      return updated;
    },
  );
}
