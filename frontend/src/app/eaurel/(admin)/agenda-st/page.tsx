import { StatusBadge } from "@/components/items/UIPrimitives";

const ITEMS = [
  { no: "ST-700/118/2026", judul: "Probity Audit 5 Proyek Strategis", tim: "Irban I & Irves", tgl: "12–28 Jun 2026", status: "Aktif" },
  { no: "ST-700/112/2026", judul: "Audit Kinerja 10 OPD Prioritas", tim: "Irban I–IV", tgl: "04–22 Mei 2026", status: "Selesai" },
  { no: "ST-700/121/2026", judul: "Reviu Laporan Keuangan Semester I", tim: "Irban II & III", tgl: "01–15 Jul 2026", status: "Terjadwal" },
];

export default function AgendaStPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Rencana &amp; Laporan</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Agenda &amp; Surat Tugas</h1>
        <p className="mt-1 text-xs text-muted">
          Nomor ST, jadwal, objek, dan susunan tim ini menjadi referensi <strong>read-only</strong> saat pembuatan LHP di SIPATUH.
        </p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">Nomor ST</th>
              <th className="px-3 py-3">Kegiatan</th>
              <th className="px-3 py-3">Tim / Irban</th>
              <th className="px-3 py-3">Periode</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ITEMS.map((i) => (
              <tr key={i.no} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-mono font-bold text-brand">{i.no}</td>
                <td className="px-3 py-3.5 font-bold text-ink">{i.judul}</td>
                <td className="px-3 py-3.5 text-muted">{i.tim}</td>
                <td className="px-3 py-3.5 text-muted">{i.tgl}</td>
                <td className="px-3 py-3.5">
                  <StatusBadge label={i.status} tone={i.status === "Selesai" ? "success" : i.status === "Aktif" ? "info" : "neutral"} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
