import { StatusBadge } from "@/components/items/UIPrimitives";

const TEMUAN = [
  { lhp: "04/LHP/2026", kode: "TM-01", judul: "Bukti pertanggungjawaban perjalanan dinas belum lengkap", nilai: "Rp 18.500.000", status: "Dalam Proses" },
  { lhp: "04/LHP/2026", kode: "TM-02", judul: "Penatausahaan aset kendaraan dinas belum diperbarui", nilai: "—", status: "Belum TL" },
  { lhp: "03/LHP/2026", kode: "TM-01", judul: "Keterlambatan penyetoran pajak daerah atas belanja jasa", nilai: "Rp 6.200.000", status: "Sesuai" },
];

export default function TemuanRekomendasiPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Operasional Pengawasan</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Temuan &amp; Rekomendasi</h1>
        <p className="mt-1 text-xs text-muted">Menjadi sumber kebenaran tunggal untuk cek bebas temuan di <strong>Besti-Konsel</strong> dan analisis pola di <strong>e-Aurel</strong>.</p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">LHP</th>
              <th className="px-3 py-3">Kode</th>
              <th className="px-3 py-3">Uraian Temuan</th>
              <th className="px-3 py-3 text-right">Nilai</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {TEMUAN.map((t) => (
              <tr key={t.lhp + t.kode} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-mono text-brand">{t.lhp}</td>
                <td className="px-3 py-3.5 font-mono font-bold">{t.kode}</td>
                <td className="px-3 py-3.5 font-semibold text-ink">{t.judul}</td>
                <td className="px-3 py-3.5 text-right font-mono">{t.nilai}</td>
                <td className="px-3 py-3.5">
                  <StatusBadge label={t.status} tone={t.status === "Sesuai" ? "success" : t.status === "Belum TL" ? "danger" : "warning"} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
