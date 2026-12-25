import { StatusBadge } from "@/components/items/UIPrimitives";

const LOGS = [
  { t: "25 Des 2026 15:10", u: "administrator", a: "Menyetujui permohonan SKBT-2026-0044", lv: "APPROVE" },
  { t: "25 Des 2026 14:42", u: "system-sync", a: "Tarik status temuan read-only dari SIPATUH", lv: "SYNC" },
  { t: "25 Des 2026 13:20", u: "administrator", a: "Aktivasi akun Non-ASN: H. La Ode Jamal", lv: "AUTH" },
];

export default function BestiAuditLogPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Keamanan &amp; Kepatuhan</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Jejak Audit Log</h1>
        <p className="mt-1 text-xs text-muted">Rekam jejak seluruh aksi pengguna, sinkronisasi SIPATUH, dan penerbitan SKBT.</p>
      </div>
      <div className="grid gap-3">
        {LOGS.map((l) => (
          <div key={l.t} className="ea-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-ink">{l.a}</p>
              <p className="mt-0.5 text-muted">{l.t} · oleh <span className="font-mono text-brand">{l.u}</span></p>
            </div>
            <StatusBadge label={l.lv} tone={l.lv === "SYNC" ? "info" : "neutral"} />
          </div>
        ))}
      </div>
    </div>
  );
}
