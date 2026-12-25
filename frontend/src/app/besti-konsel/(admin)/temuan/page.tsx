import { StatusBadge } from "@/components/items/UIPrimitives";

const TEMUAN = [
  { ref: "04/LHP/2026 · TM-01", subjek: "Dinas Kesehatan", uraian: "Bukti perjalanan dinas belum lengkap", source: "SIPATUH", status: "Dalam Proses" },
  { ref: "BPK-2025/LHP-12", subjek: "Dinas PUPR", uraian: "Kelebihan pembayaran paket fisik (arsip eksternal)", source: "EKSTERNAL (BPK)", status: "Sesuai" },
];

export default function BestiTemuanPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Integrasi Single Source of Truth</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Data Temuan (SIPATUH + Eksternal)</h1>
        <p className="mt-1 text-xs text-muted">Temuan Inspektorat ditarik <strong>read-only dari SIPATUH</strong>; temuan eksternal (BPK/APIP lain) dicatat terpisah dengan penanda sumber.</p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">Referensi</th>
              <th className="px-3 py-3">Unit / Subjek</th>
              <th className="px-3 py-3">Uraian</th>
              <th className="px-3 py-3">Sumber</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {TEMUAN.map((t) => (
              <tr key={t.ref} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-mono font-bold text-brand">{t.ref}</td>
                <td className="px-3 py-3.5 font-bold text-ink">{t.subjek}</td>
                <td className="px-3 py-3.5 text-muted">{t.uraian}</td>
                <td className="px-3 py-3.5"><StatusBadge label={t.source} tone={t.source === "SIPATUH" ? "info" : "neutral"} /></td>
                <td className="px-3 py-3.5"><StatusBadge label={t.status} tone={t.status === "Sesuai" ? "success" : "warning"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
