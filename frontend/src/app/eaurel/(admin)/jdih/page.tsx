import { StatusBadge } from "@/components/items/UIPrimitives";

const REGS = [
  { no: "Perbup No. 1 Tahun 2012", judul: "Pedoman Tindak Lanjut Hasil Pemeriksaan (Batas 60 Hari)", tag: "TLHP" },
  { no: "Kepbup No. 700.1/549/2026", judul: "Program Kerja Pengawasan Tahunan (PKPT) 2026", tag: "PKPT" },
  { no: "PP No. 60 Tahun 2008", judul: "Sistem Pengendalian Intern Pemerintah (SPIP)", tag: "SPIP" },
  { no: "SAIPI (AAIPI)", judul: "Standar Audit Intern Pemerintah Indonesia", tag: "Standar" },
];

export default function JdihPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Referensi &amp; Basis RAG</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">JDIH Pengawasan</h1>
        <p className="mt-1 text-xs text-muted">Kumpulan regulasi pengawasan yang disiapkan sebagai knowledge base RAG untuk Gemini Audit AI (Tahap 2).</p>
      </div>
      <div className="grid gap-3">
        {REGS.map((r) => (
          <div key={r.no} className="ea-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-mono text-xs font-bold text-brand">{r.no}</p>
              <p className="mt-0.5 text-sm font-bold text-ink">{r.judul}</p>
            </div>
            <StatusBadge label={r.tag} />
          </div>
        ))}
      </div>
    </div>
  );
}
