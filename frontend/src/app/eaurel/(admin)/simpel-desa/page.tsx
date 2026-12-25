import { StatusBadge } from "@/components/items/UIPrimitives";

const DESA = [
  { nama: "Desa Andoolo", kec: "Andoolo", pagu: "Rp 1,42 M", risiko: "Sedang", irban: "Irban I" },
  { nama: "Desa Tinanggea", kec: "Tinanggea", pagu: "Rp 1,68 M", risiko: "Tinggi", irban: "Irban II" },
  { nama: "Desa Ranomeeto", kec: "Ranomeeto", pagu: "Rp 1,35 M", risiko: "Rendah", irban: "Irban III" },
];

export default function SimpelDesaPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Pemeriksaan &amp; AI</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">SIMPEL DESA</h1>
        <p className="mt-1 text-xs text-muted">Pemetaan risiko dan prioritas pengawasan Dana Desa &amp; ADD di 25 kecamatan.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {DESA.map((d) => (
          <div key={d.nama} className="ea-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted">{d.kec}</span>
              <StatusBadge label={`Risiko ${d.risiko}`} tone={d.risiko === "Tinggi" ? "danger" : d.risiko === "Sedang" ? "warning" : "success"} />
            </div>
            <h2 className="text-lg font-bold text-ink">{d.nama}</h2>
            <p className="text-xs text-muted">Pagu: <strong className="text-ink">{d.pagu}</strong> · {d.irban}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
