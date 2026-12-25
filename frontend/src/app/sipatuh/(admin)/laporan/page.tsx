import { StatusBadge } from "@/components/items/UIPrimitives";

const REPORTS = [
  { nama: "Matriks Tindak Lanjut Seluruh Irban", format: "PDF Landscape / CSV", periode: "Semester I · 2026" },
  { nama: "Rekapitulasi Nilai Kerugian & Setoran Kas", format: "PDF / CSV", periode: "Triwulan II · 2026" },
  { nama: "Laporan Kepatuhan OPD & Daftar SP1–SP3", format: "PDF Landscape", periode: "2026" },
];

export default function LaporanSipatuhPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Operasional Pengawasan</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Laporan Pengawasan Daerah</h1>
        <p className="mt-1 text-xs text-muted">Ekspor laporan resmi TLHP untuk Inspektur, Bupati, dan APIP.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {REPORTS.map((r) => (
          <div key={r.nama} className="ea-card p-5 space-y-2">
            <StatusBadge label={r.periode} />
            <h2 className="pt-1 text-sm font-bold text-ink">{r.nama}</h2>
            <p className="text-xs text-muted">Format: {r.format}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
