import { Unplug } from "lucide-react";
import { Chart3DDonut } from "@/components/charts/Chart3DDonut";
import { StatusBadge } from "@/components/items/UIPrimitives";
import { formatNumber } from "@/utilities/format";
import type { SipatuhSummary, StatusSumber, Sumber } from "./types";

const LABEL: Record<StatusSumber, string> = {
  terhubung: "Terhubung",
  belum_dikonfigurasi: "Belum dikonfigurasi",
  ditolak: "Akses ditolak",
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
