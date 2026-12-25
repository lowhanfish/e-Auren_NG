import { StatusBadge } from "@/components/items/UIPrimitives";

const SURAT = [
  { no: "SKBT-2026-0042", nama: "Siti Aminah, S.Kep.", tgl: "20 Jun 2026", qr: "Terverifikasi" },
  { no: "SKBT-2026-0041", nama: "H. La Ode Jamal", tgl: "18 Jun 2026", qr: "Terverifikasi" },
];

export default function BestiSuratPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Arsip Surat SKBT (PDF + QR)</h1>
        <p className="mt-1 text-xs text-muted">Seluruh surat elektronik resmi yang telah diterbitkan dan dapat diverifikasi via QR publik.</p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-xs font-semibold text-muted">
              <th className="px-3 py-3">Nomor Surat</th>
              <th className="px-3 py-3">Pemohon</th>
              <th className="px-3 py-3">Tanggal Terbit</th>
              <th className="px-3 py-3">QR Publik</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {SURAT.map((s) => (
              <tr key={s.no} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 tabular-nums font-bold text-brand">{s.no}</td>
                <td className="px-3 py-3.5 font-bold text-ink">{s.nama}</td>
                <td className="px-3 py-3.5 text-muted">{s.tgl}</td>
                <td className="px-3 py-3.5"><StatusBadge label={s.qr} tone="success" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
