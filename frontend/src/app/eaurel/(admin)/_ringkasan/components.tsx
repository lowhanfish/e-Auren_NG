import { Unplug } from "lucide-react";
import { Chart3DDonut } from "@/components/charts/Chart3DDonut";
import { TableStateRow } from "@/components/items/DataNotice";
import { StatusBadge } from "@/components/items/UIPrimitives";
import { formatNumber, formatRupiah } from "@/utilities/format";
import type { SipatuhSummary, StatusSumber, Sumber } from "./types";

const LABEL: Record<StatusSumber, string> = {
  terhubung: "Terhubung",
  belum_dikonfigurasi: "Belum dikonfigurasi",
  ditolak: "Akses ditolak",
  tidak_ditemukan: "Tidak ditemukan",
  tidak_terjangkau: "Tidak terjangkau",
  respons_tidak_valid: "Respons tidak valid",
};

export function SumberBadge({
  nama,
  sumber,
  isMock,
}: {
  nama: string;
  sumber: Sumber<unknown>;
  isMock: boolean;
}) {
  if (isMock) return <StatusBadge label={`${nama}: Data contoh`} tone="warning" />;
  return (
    <StatusBadge
      label={`${nama}: ${LABEL[sumber.status]}`}
      tone={sumber.status === "terhubung" ? "success" : "warning"}
    />
  );
}

/** Ditampilkan sebagai ganti angka saat sumber integrasi tidak tersedia. */
export function SumberKosong({ pesan }: { pesan: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-center text-xs text-muted">
      <Unplug size={20} />
      <p>{pesan}</p>
    </div>
  );
}

const WARNA_STATUS: Record<string, string> = {
  Sesuai: "#10b981",
  "Belum Sesuai": "#f59e0b",
  "Belum Ditindaklanjuti": "#f43f5e",
  "Tidak Dapat Ditindaklanjuti": "#64748b",
};

export function StatusTlhpDonut({ data }: { data: SipatuhSummary }) {
  if (data.metrics.total_rekomendasi === 0) {
    return <SumberKosong pesan={`Belum ada rekomendasi di SIPATUH untuk tahun ${data.tahun}.`} />;
  }
  return (
    <Chart3DDonut
      slices={data.status_breakdown.map((s) => ({
        label: s.nama,
        value: s.count,
        color: WARNA_STATUS[s.nama] ?? (s.kategori === "SELESAI" ? "#0ea5e9" : "#a855f7"),
      }))}
      centerValue={`${formatNumber(data.metrics.persentase_selesai)}%`}
      centerLabel="Tuntas"
    />
  );
}

export function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="ea-card p-4">
      <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-2xl font-black text-ink">{value}</p>
      {sub && <p className="mt-1 text-[11px] text-muted">{sub}</p>}
    </div>
  );
}

export function TabelOpd({ data }: { data: SipatuhSummary }) {
  const opd = [...data.opd_breakdown].sort((a, b) => b.total_temuan - a.total_temuan);
  return (
    <table className="w-full min-w-[720px] border-collapse text-left text-xs">
      <thead>
        <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
          <th className="px-3 py-3">OPD</th>
          <th className="px-3 py-3 text-right">Temuan</th>
          <th className="px-3 py-3 text-right">Rekomendasi</th>
          <th className="px-3 py-3 text-right">Belum Selesai</th>
          <th className="px-3 py-3 text-right">Tuntas</th>
          <th className="px-3 py-3 text-right">Sisa Nilai</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {opd.length === 0 && (
          <TableStateRow colSpan={6} loading={false} text="Belum ada LHP tahun ini." />
        )}
        {opd.map((o) => (
          <tr key={`${o.nama_opd}-${o.irban_nama}`} className="hover:bg-brand-soft/40">
            <td className="px-3 py-3.5">
              <p className="font-bold text-ink">{o.nama_opd}</p>
              <p className="mt-0.5 text-muted">{o.irban_nama}</p>
            </td>
            <td className="px-3 py-3.5 text-right font-mono">
              {formatNumber(o.total_temuan)}
            </td>
            <td className="px-3 py-3.5 text-right font-mono">
              {formatNumber(o.total_rekomendasi)}
            </td>
            <td className="px-3 py-3.5 text-right font-mono">
              {formatNumber(o.belum_selesai)}
            </td>
            <td className="px-3 py-3.5 text-right font-mono">
              {formatNumber(o.persen_selesai)}%
            </td>
            <td className="px-3 py-3.5 text-right font-mono">
              {formatRupiah(o.sisa_rekomendasi)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
