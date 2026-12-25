import { StatusBadge } from "@/components/items/UIPrimitives";

const ROLES = [
  { name: "super_admin", desc: "Akses penuh Besti-Konsel, RBAC, dan approval akhir", users: 2 },
  { name: "verifikator_irban", desc: "Meninjau permohonan SKBT & status temuan SIPATUH", users: 5 },
  { name: "pemohon_asn", desc: "Default role untuk seluruh ASN EGOV yang login", users: 412 },
  { name: "pemohon_non_asn", desc: "Khusus Kepala Desa / Non-ASN (terisolasi)", users: 38 },
];

export default function BestiGroupPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Master &amp; RBAC</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Role &amp; Matriks Hak Akses</h1>
        <p className="mt-1 text-xs text-muted">Pengaturan grup peran dinamis untuk Besti-Konsel.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {ROLES.map((r) => (
          <div key={r.name} className="ea-card p-5 flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-bold text-brand">{r.name}</p>
              <p className="mt-1 text-xs text-muted">{r.desc}</p>
            </div>
            <StatusBadge label={`${r.users} user`} />
          </div>
        ))}
      </div>
    </div>
  );
}
