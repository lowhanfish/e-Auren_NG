import Link from "next/link";
import { Sparkles } from "lucide-react";
import { StatusBadge } from "@/components/items/UIPrimitives";

const SPJ_LIST = [
  { opd: "Dinas Kesehatan", bulan: "Mei 2026", nominal: "Rp 412.500.000", ai: "3 Catatan", status: "Direviu" },
  { opd: "Dinas PUPR", bulan: "Mei 2026", nominal: "Rp 1.280.000.000", ai: "Menunggu AI", status: "Diterima" },
  { opd: "Dinas Pendidikan", bulan: "April 2026", nominal: "Rp 640.000.000", ai: "Lengkap", status: "Selesai" },
];

export default function PengawasanSpjPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Pemeriksaan &amp; AI</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Pengawasan Bulanan (SPJ)</h1>
          <p className="mt-1 text-xs text-muted">Pemeriksaan kelengkapan dan kepatuhan SPJ bulanan dari 36 OPD binaan.</p>
        </div>
        <Link href="/eaurel/audit-ai" className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-bold text-accent-ink">
          <Sparkles size={14} /> Analisis dengan Gemini AI
        </Link>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">OPD</th>
              <th className="px-3 py-3">Periode</th>
              <th className="px-3 py-3 text-right">Nominal SPJ</th>
              <th className="px-3 py-3">Pra-Audit AI</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {SPJ_LIST.map((r) => (
              <tr key={r.opd + r.bulan} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-bold text-ink">{r.opd}</td>
                <td className="px-3 py-3.5 text-muted">{r.bulan}</td>
                <td className="px-3 py-3.5 text-right font-mono">{r.nominal}</td>
                <td className="px-3 py-3.5 text-brand font-semibold">{r.ai}</td>
                <td className="px-3 py-3.5"><StatusBadge label={r.status} tone={r.status === "Selesai" ? "success" : "info"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
