import { StatusBadge } from "@/components/items/UIPrimitives";

const SPS = [
  { no: "700/SP1-014/2026", lhp: "04/LHP/2026", opd: "Dinas Kesehatan", level: "SP1 (≥30 hari)", tte: "Menunggu TTE" },
  { no: "700/SP2-008/2026", lhp: "02/LHP/2026", opd: "Dinas PUPR", level: "SP2 (≥45 hari)", tte: "SIGNED · BSrE" },
];

export default function SuratPeringatanPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Perbup No. 1 Tahun 2012</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Surat Peringatan (SP1–SP3) &amp; TTE BSrE</h1>
        <p className="mt-1 text-xs text-muted">Jadwal otomatis sejak tanggal diterima LHP: SP1 ≥ 30 hari, SP2 ≥ 45 hari, SP3 ≥ 60 hari.</p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[620px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">Nomor Surat</th>
              <th className="px-3 py-3">Ref. LHP</th>
              <th className="px-3 py-3">OPD</th>
              <th className="px-3 py-3">Tingkat</th>
              <th className="px-3 py-3">Status TTE</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {SPS.map((s) => (
              <tr key={s.no} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-mono font-bold text-ink">{s.no}</td>
                <td className="px-3 py-3.5 font-mono text-brand">{s.lhp}</td>
                <td className="px-3 py-3.5 font-semibold text-ink">{s.opd}</td>
                <td className="px-3 py-3.5"><StatusBadge label={s.level} tone="warning" /></td>
                <td className="px-3 py-3.5"><StatusBadge label={s.tte} tone={s.tte.includes("SIGNED") ? "success" : "info"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
