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
  // Status yang tidak dipakai dilewati, dan ekor daftar digabung supaya grafik tetap terbaca
  const terpakai = data.status_breakdown
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);
  const ekor = terpakai.length > 6 ? terpakai.slice(5) : [];
  const status = terpakai.slice(0, terpakai.length - ekor.length);
  if (ekor.length > 0) {
    status.push({
      nama: "Status lain",
      kategori: "",
      count: ekor.reduce((n, s) => n + s.count, 0),
    });
  }
  return (
    <Chart3DDonut
      slices={status.map((s) => ({
        label: s.nama,
        value: s.count,
        color: WARNA_STATUS[s.nama] ?? (s.kategori === "SELESAI" ? "#0ea5e9" : "#a855f7"),
      }))}
      centerValue={`${formatNumber(data.metrics.persentase_selesai)}%`}
      centerLabel="Tuntas"
    />
  );
}

export function TabelOpd({ data }: { data: SipatuhSummary }) {
  const opd = [...data.opd_breakdown].sort((a, b) => b.total_temuan - a.total_temuan);
  return (
    <table className="w-full min-w-[720px] border-collapse text-left text-xs">
      <thead>
        <tr>
          <th>OPD</th>
          <th className="text-right">Temuan</th>
          <th className="text-right">Rekomendasi</th>
          <th className="text-right">Belum Selesai</th>
          <th className="text-right">Tuntas</th>
          <th className="text-right">Sisa Nilai</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {opd.length === 0 && (
          <TableStateRow colSpan={6} loading={false} text="Belum ada LHP tahun ini." />
        )}
        {opd.map((o) => (
          <tr key={`${o.nama_opd}-${o.irban_nama}`}>
            <td>
              <p className="font-bold text-ink">{o.nama_opd}</p>
              <p className="mt-0.5 text-muted">{o.irban_nama}</p>
            </td>
            <td className="text-right font-mono">
              {formatNumber(o.total_temuan)}
            </td>
            <td className="text-right font-mono">
              {formatNumber(o.total_rekomendasi)}
            </td>
            <td className="text-right font-mono">
              {formatNumber(o.belum_selesai)}
            </td>
            <td className="text-right font-mono">
              {formatNumber(o.persen_selesai)}%
            </td>
            <td className="text-right font-mono">
              {formatRupiah(o.sisa_rekomendasi)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
