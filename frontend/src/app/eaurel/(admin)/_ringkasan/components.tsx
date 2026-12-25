import { Unplug } from "lucide-react";
import { BatangStatus } from "@/components/charts/BatangStatus";
import { StatusBadge } from "@/components/items/UIPrimitives";
import { TableStateRow } from "@/components/items/DataNotice";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import type { BestiStats, SipatuhSummary, StatusSumber, Sumber } from "./types";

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
  Sesuai: "var(--success)",
  "Belum Sesuai": "var(--warning)",
  "Belum Ditindaklanjuti": "var(--danger)",
  "Tidak Dapat Ditindaklanjuti": "var(--muted)",
};

export function StatusTindakLanjut({ data }: { data: SipatuhSummary }) {
  if (data.metrics.total_rekomendasi === 0) {
    return <SumberKosong pesan={`Belum ada rekomendasi di SIPATUH untuk tahun ${data.tahun}.`} />;
  }
  return (
    <BatangStatus
      data={data.status_breakdown.map((s) => ({
        label: s.nama,
        nilai: s.count,
        warna:
          WARNA_STATUS[s.nama] ?? (s.kategori === "SELESAI" ? "var(--info)" : "var(--mark)"),
      }))}
    />
  );
}

export interface AngkaItem {
  label: string;
  nilai: string;
  ket?: string;
}

/** Deret angka utama dalam satu bidang, dipisah garis. */
export function DeretAngka({ items }: { items: AngkaItem[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line xl:grid-flow-col xl:auto-cols-fr xl:grid-cols-none">
      {items.map((i) => (
        <div key={i.label} className="bg-surface px-4 py-4 sm:px-5">
          <dt className="text-xs text-muted">{i.label}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-ink sm:text-2xl">
            {i.nilai}
          </dd>
          {i.ket && <dd className="mt-1 text-xs text-muted">{i.ket}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function angkaSipatuh(data: SipatuhSummary): AngkaItem[] {
  const m = data.metrics;
  return [
    { label: "LHP", nilai: formatNumber(m.total_lhp), ket: `${formatNumber(m.lhp_open)} masih terbuka` },
    { label: "Temuan", nilai: formatNumber(m.total_temuan), ket: formatShortRupiah(m.total_nilai_temuan) },
    {
      label: "Rekomendasi tuntas",
      nilai: `${formatNumber(m.persentase_selesai)}%`,
      ket: `${formatNumber(m.rekomendasi_belum_selesai)} belum selesai`,
    },
    { label: "Sisa nilai rekomendasi", nilai: formatShortRupiah(m.sisa_nilai_rekomendasi) },
  ];
}

export function angkaBesti(data: BestiStats): AngkaItem[] {
  return [
    { label: "Permohonan", nilai: formatNumber(data.total_permohonan) },
    { label: "SKBT terbit", nilai: formatNumber(data.surat_terbit) },
    { label: "Temuan tuntas", nilai: formatNumber(data.temuan_tuntas) },
    {
      label: "Rata-rata proses",
      nilai: data.rata_rata_sla_jam === null ? "–" : `${formatNumber(data.rata_rata_sla_jam)} jam`,
    },
  ];
}

export function TabelOpd({ data }: { data: SipatuhSummary }) {
  const opd = [...data.opd_breakdown].sort((a, b) => b.belum_selesai - a.belum_selesai);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-line text-xs font-semibold text-muted">
            <th className="py-3 pr-3">OPD</th>
            <th className="px-3 py-3 text-right">Temuan</th>
            <th className="px-3 py-3 text-right">Rekomendasi</th>
            <th className="px-3 py-3 text-right">Belum selesai</th>
            <th className="px-3 py-3 text-right">Tuntas</th>
            <th className="py-3 pl-3 text-right">Sisa nilai</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {opd.length === 0 && (
            <TableStateRow colSpan={6} loading={false} text="Belum ada LHP tahun ini." />
          )}
          {opd.map((o) => (
            <tr key={`${o.nama_opd}-${o.irban_nama}`}>
              <td className="py-3 pr-3">
                <p className="font-medium text-ink">{o.nama_opd}</p>
                <p className="text-muted">{o.irban_nama}</p>
              </td>
              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(o.total_temuan)}</td>
              <td className="px-3 py-3 text-right tabular-nums">
                {formatNumber(o.total_rekomendasi)}
              </td>
              <td className="px-3 py-3 text-right font-semibold tabular-nums">
                {formatNumber(o.belum_selesai)}
              </td>
              <td className="px-3 py-3 text-right tabular-nums">
                {formatNumber(o.persen_selesai)}%
              </td>
              <td className="py-3 pl-3 text-right tabular-nums">
                {formatRupiah(o.sisa_rekomendasi)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
