import { StatusBadge } from "@/components/items/UIPrimitives";

const USERS = [
  { nama: "Inspektur Daerah", role: "super_admin", src: "EGOV" },
  { nama: "Budi Santoso, S.Sos.", role: "pemohon_asn", src: "EGOV" },
  { nama: "H. La Ode Jamal", role: "pemohon_non_asn", src: "LOCAL" },
];

export default function BestiUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pengguna Aktif Besti-Konsel</h1>
        <p className="mt-1 text-xs text-muted">Gabungan ASN (sumber tunggal <strong>EGOV</strong>) dan Non-ASN terverifikasi (<strong>LOCAL</strong>).</p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[520px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-xs font-semibold text-muted">
              <th className="px-3 py-3">Nama</th>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3">Sumber Akun</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {USERS.map((u) => (
              <tr key={u.nama} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-bold text-ink">{u.nama}</td>
                <td className="px-3 py-3.5"><StatusBadge label={u.role} /></td>
                <td className="px-3 py-3.5"><StatusBadge label={u.src} tone={u.src === "EGOV" ? "info" : "neutral"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
