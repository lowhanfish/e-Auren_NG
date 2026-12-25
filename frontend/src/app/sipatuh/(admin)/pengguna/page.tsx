import { StatusBadge } from "@/components/items/UIPrimitives";

const USERS = [
  { nama: "Inspektur Daerah", role: "SUPER_ADMIN", irban: "Semua (I–V)", status: "Aktif" },
  { nama: "Andi Pratama, S.E., M.Si.", role: "ADMIN_IRBAN", irban: "Irban I", status: "Aktif" },
  { nama: "Irham Kalenggo, S.Sos., M.Si.", role: "BUPATI", irban: "Read-Only", status: "Aktif" },
];

export default function PenggunaSipatuhPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Master &amp; Administrasi</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Pengguna &amp; Aktivasi Akun</h1>
        <p className="mt-1 text-xs text-muted">Menggunakan akun tunggal <strong>EGOV</strong> yang sama dengan e-Aurel &amp; Besti-Konsel.</p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">Nama</th>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3">Wilayah Irban</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {USERS.map((u) => (
              <tr key={u.nama} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-bold text-ink">{u.nama}</td>
                <td className="px-3 py-3.5"><StatusBadge label={u.role} /></td>
                <td className="px-3 py-3.5 text-muted">{u.irban}</td>
                <td className="px-3 py-3.5"><StatusBadge label={u.status} tone="success" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
