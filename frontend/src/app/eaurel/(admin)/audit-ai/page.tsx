"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, FileUp, Sparkles } from "lucide-react";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";
import { toast } from "sonner";

interface AiFinding {
  id: string;
  kategori: string;
  tingkat: "Tinggi" | "Sedang" | "Rendah";
  uraian: string;
  rujukan: string;
  saran: string;
}

const DEMO_FINDINGS: AiFinding[] = [
  {
    id: "ai-1",
    kategori: "Kelengkapan SPJ (Rule Check)",
    tingkat: "Sedang",
    uraian: "Terdapat 2 kuitansi perjalanan dinas yang belum melampirkan bukti boarding pass / surat perintah tugas.",
    rujukan: "Halaman 4 & 11 dokumen SPJ Triwulan II",
    saran: "Lakukan konfirmasi fisik ke bendahara pengeluaran OPD dan minta lampiran pendukung.",
  },
  {
    id: "ai-2",
    kategori: "Kesesuaian Nominal (Rule Check)",
    tingkat: "Tinggi",
    uraian: "Selisih penjumlahan sub-kegiatan belanja makan minum sebesar Rp 4.250.000 antara rekapitulasi dan bukti transfer.",
    rujukan: "Lampiran B, Baris 14–22",
    saran: "Periksa ulang daftar hadir kegiatan dan mutasi rekening kas daerah.",
  },
  {
    id: "ai-3",
    kategori: "Telaah Kepatuhan (Gemini AI)",
    tingkat: "Rendah",
    uraian: "Uraian spesifikasi teknis pengadaan ATK belum mencantumkan satuan ukuran standar secara konsisten.",
    rujukan: "KAK Pengadaan hal. 2",
    saran: "Catat sebagai saran perbaikan administrasi pada CHR.",
  },
];

export default function AuditAiPage() {
  const [fileName, setFileName] = useState("SPJ_Dinkes_TW2_2026.pdf");
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<AiFinding[]>(DEMO_FINDINGS);

  const runDemo = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setResults(DEMO_FINDINGS);
      toast.success("Analisis Hybrid (Rule Check + Gemini AI) selesai — berstatus DRAFT AI");
    }, 900);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
          Pemeriksaan &amp; Kecerdasan Buatan
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">
          Audit Awal Otomatis (Gemini AI)
        </h1>
        <p className="mt-1 text-xs text-muted">
          Pendekatan Hybrid: Rule Check deterministik (Python) + Direct Gemini Structured JSON
          (Tahap 2: RAG JDIH &amp; pola temuan SIPATUH).
        </p>
      </div>

      {/* Important Guardrail Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-ink">
        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />
        <p>
          <strong>Prinsip Pengawasan:</strong> Seluruh hasil analisis Gemini AI berstatus{" "}
          <span className="font-bold">DRAFT_AI (Decision Support)</span>. Penetapan temuan dan
          tindak lanjut final tetap 100% diverifikasi secara manual oleh auditor manusia.
        </p>
      </div>

      {/* Upload & Run Card */}
      <div className="ea-card p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-muted">
              Dokumen SPJ / Kontrak / KAK (PDF)
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-brand/40 bg-brand-soft/40 px-4 py-3 text-xs">
              <FileUp size={18} className="text-brand" />
              <input
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full bg-transparent font-semibold text-ink outline-none"
              />
            </div>
          </div>
          <BButton onClick={runDemo} disabled={analyzing} className="h-11">
            <Sparkles size={15} /> {analyzing ? "Menganalisis..." : "Jalankan Audit Awal AI"}
          </BButton>
        </div>
      </div>

      {/* Results */}
      <div className="grid gap-4">
        {results.map((f) => (
          <article key={f.id} className="ea-card p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
                {f.kategori}
              </span>
              <div className="flex items-center gap-2">
                <StatusBadge label="DRAFT_AI" tone="info" />
                <StatusBadge
                  label={`Risiko ${f.tingkat}`}
                  tone={f.tingkat === "Tinggi" ? "danger" : f.tingkat === "Sedang" ? "warning" : "success"}
                />
              </div>
            </div>
            <p className="text-sm font-semibold leading-relaxed text-ink">{f.uraian}</p>
            <p className="text-xs text-muted">
              <strong>Rujukan dokumen:</strong> {f.rujukan}
            </p>
            <div className="flex items-start gap-2 rounded-xl border border-line bg-canvas p-3 text-xs text-ink">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
              <span>
                <strong>Saran pengujian auditor:</strong> {f.saran}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
