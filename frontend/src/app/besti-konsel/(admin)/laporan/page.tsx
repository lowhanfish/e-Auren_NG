import { StatusBadge } from "@/components/items/UIPrimitives";

export default function BestiLaporanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Laporan Layanan SKBT</h1>
        <p className="mt-1 text-xs text-muted">Statistik penerbitan SKBT, kepatuhan SLA, dan rekap pemohon ASN vs Non-ASN.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { t: "Rekap Penerbitan SKBT Semester I", f: "Excel / PDF", p: "2026" },
          { t: "Laporan Kepatuhan SLA Verifikasi", f: "PDF", p: "Triwulan II" },
          { t: "Statistik Pemohon per OPD & Desa", f: "Excel", p: "2026" },
        ].map((r) => (
          <div key={r.t} className="ea-card p-5 space-y-2">
            <StatusBadge label={r.p} />
            <h2 className="pt-1 text-sm font-bold text-ink">{r.t}</h2>
            <p className="text-xs text-muted">Format: {r.f}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
