import { StatusBadge } from "@/components/items/UIPrimitives";

const LHP_ROWS = [
  { no: "04/LHP/2026", stRef: "ST-700/112/2026", opd: "Dinas Kesehatan", irban: "Irban I", umur: "34 hari", status: "SP1 Eligible" },
  { no: "03/LHP/2026", stRef: "ST-700/098/2026", opd: "Dinas Pendidikan", irban: "Irban II", umur: "18 hari", status: "Dalam Proses" },
  { no: "01/LHP/2026", stRef: "ST-700/041/2026", opd: "BKAD", irban: "Irban I", umur: "—", status: "Selesai" },
];

export default function SipatuhLhpPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">SIPATUH · LHP</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Daftar Laporan Hasil Pemeriksaan</h1>
        <p className="mt-1 text-xs text-muted">
          Kolom <strong>Ref. ST</strong> ditarik otomatis secara read-only dari modul Agenda &amp; Surat Tugas <strong>e-Aurel</strong>.
        </p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">Nomor LHP</th>
              <th className="px-3 py-3">Ref. ST (e-Aurel)</th>
              <th className="px-3 py-3">OPD</th>
              <th className="px-3 py-3">Irban</th>
              <th className="px-3 py-3">Umur TL</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {LHP_ROWS.map((r) => (
              <tr key={r.no} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-mono font-bold text-ink">{r.no}</td>
                <td className="px-3 py-3.5 font-mono text-brand">{r.stRef}</td>
                <td className="px-3 py-3.5 font-semibold text-ink">{r.opd}</td>
                <td className="px-3 py-3.5 text-muted">{r.irban}</td>
                <td className="px-3 py-3.5 text-muted">{r.umur}</td>
                <td className="px-3 py-3.5">
                  <StatusBadge
                    label={r.status}
                    tone={r.status === "Selesai" ? "success" : r.status === "SP1 Eligible" ? "warning" : "info"}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
