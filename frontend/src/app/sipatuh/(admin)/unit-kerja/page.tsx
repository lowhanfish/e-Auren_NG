import { StatusBadge } from "@/components/items/UIPrimitives";

const MAPPING = [
  { irban: "Irban I", opd: "8 OPD (Dinkes, BKAD, Setda, ...)", pejabat: "Definitif" },
  { irban: "Irban II", opd: "8 OPD (PUPR, Disdik, ...)", pejabat: "Definitif" },
  { irban: "Irban III", opd: "7 OPD (Dishub, Kominfo, ...)", pejabat: "PLT" },
  { irban: "Irban IV", opd: "7 OPD (Bappeda, Bapenda, ...)", pejabat: "Definitif" },
  { irban: "Irban Khusus (Irves)", opd: "Lintas Wilayah / Investigasi", pejabat: "Definitif" },
];

export default function UnitKerjaPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Master &amp; Administrasi</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Unit Kerja &amp; Pemetaan Irban</h1>
        <p className="mt-1 text-xs text-muted">Sinkronisasi struktur OPD read-only dari <strong>SIMPEG</strong> ke 5 wilayah kerja Irban.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {MAPPING.map((m) => (
          <div key={m.irban} className="ea-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <strong className="text-sm font-extrabold text-ink">{m.irban}</strong>
              <StatusBadge label={m.pejabat} tone={m.pejabat === "Definitif" ? "success" : "warning"} />
            </div>
            <p className="text-xs text-muted">{m.opd}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
