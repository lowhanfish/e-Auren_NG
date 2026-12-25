import { StatusBadge } from "@/components/items/UIPrimitives";

const LAPORAN = [
  { periode: "Triwulan II · 2026", judul: "Ikhtisar Hasil Pengawasan & Progres TLHP Daerah", sumber: "e-Aurel + SIPATUH", status: "Siap Kirim" },
  { periode: "Triwulan I · 2026", judul: "Laporan Kinerja Pengawasan APIP Konawe Selatan", sumber: "e-Aurel + SIPATUH", status: "Disampaikan" },
];

export default function LaporanBerkalaPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Rencana &amp; Laporan</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Laporan Berkala untuk Bupati</h1>
        <p className="mt-1 text-xs text-muted">Ringkasan eksekutif otomatis menggabungkan capaian PKPT (e-Aurel) dan TLHP (read-only dari SIPATUH).</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {LAPORAN.map((l) => (
          <div key={l.periode} className="ea-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand">{l.periode}</span>
              <StatusBadge label={l.status} tone={l.status === "Disampaikan" ? "success" : "warning"} />
            </div>
            <h2 className="text-base font-bold text-ink">{l.judul}</h2>
            <p className="text-xs text-muted">Sumber: {l.sumber}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
