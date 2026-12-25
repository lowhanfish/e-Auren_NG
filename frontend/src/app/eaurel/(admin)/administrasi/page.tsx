import { StatusBadge } from "@/components/items/UIPrimitives";

const USERS = [
  { nama: "Inspektur Daerah", user: "administrator", role: "SUPER_ADMIN", scope: "Semua Irban (I–V)", src: "EGOV" },
  { nama: "Andi Pratama, S.E., M.Si.", user: "irban1.konsel", role: "ADMIN_IRBAN", scope: "Irban I", src: "EGOV" },
  { nama: "Siti Rahmawati, S.Ak.", user: "auditor.konsel", role: "AUDITOR", scope: "Irban II", src: "EGOV" },
  { nama: "Irham Kalenggo, S.Sos., M.Si.", user: "bupati.konsel", role: "BUPATI", scope: "Read-Only Eksekutif", src: "EGOV" },
];

export default function AdministrasiPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Administrasi</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Pengguna &amp; Hak Akses Terpusat</h1>
        <p className="mt-1 text-xs text-muted">Satu kredensial EGOV untuk e-Aurel, SIPATUH, dan Besti-Konsel; akses dibedakan oleh role &amp; Irban scoping.</p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">Nama</th>
              <th className="px-3 py-3">Username EGOV</th>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3">Cakupan</th>
              <th className="px-3 py-3">Sumber</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {USERS.map((u) => (
              <tr key={u.user} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-bold text-ink">{u.nama}</td>
                <td className="px-3 py-3.5 font-mono text-muted">{u.user}</td>
                <td className="px-3 py-3.5"><StatusBadge label={u.role} /></td>
                <td className="px-3 py-3.5 text-muted">{u.scope}</td>
                <td className="px-3 py-3.5"><StatusBadge label={u.src} tone="info" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
