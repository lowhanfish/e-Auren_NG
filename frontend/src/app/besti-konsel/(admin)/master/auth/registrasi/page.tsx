"use client";

import { toast } from "sonner";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";

const PENDING = [
  { nama: "H. La Ode Jamal", jabatan: "Kepala Desa Andoolo", tgl: "24 Des 2026", status: "PENDING" },
  { nama: "Muh. Arsyad", jabatan: "Sekretaris Desa Tinanggea", tgl: "25 Des 2026", status: "PENDING" },
];

export default function BestiRegistrasiPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Master &amp; RBAC</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Persetujuan Registrasi Non-ASN</h1>
        <p className="mt-1 text-xs text-muted">Akun Non-ASN berstatus <code>PENDING</code> hingga disetujui Administrator Besti-Konsel.</p>
      </div>
      <div className="grid gap-3">
        {PENDING.map((p) => (
          <div key={p.nama} className="ea-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-ink">{p.nama}</p>
              <p className="text-xs text-muted">{p.jabatan} · Daftar: {p.tgl}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge label={p.status} tone="warning" />
              <BButton size="sm" onClick={() => toast.success(`${p.nama} disetujui (preview)`)}>Setujui</BButton>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
