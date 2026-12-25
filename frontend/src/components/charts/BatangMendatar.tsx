import { formatNumber } from "@/utilities/format";

export interface BatangItem {
  label: string;
  nilai: number;
}

/** Perbandingan jumlah antar kategori. Nilai selalu tertulis di ujung batang. */
export function BatangMendatar({
  data,
  satuan = "",
  maks,
}: {
  data: BatangItem[];
  satuan?: string;
  maks?: number;
}) {
  const puncak = maks ?? Math.max(...data.map((d) => d.nilai), 1);
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li
          key={d.label}
          title={`${d.label}: ${formatNumber(d.nilai)}${satuan}`}
          className="grid grid-cols-[minmax(0,9.5rem)_1fr_3.5rem] items-center gap-3 text-xs"
        >
          <span className="truncate text-ink">{d.label}</span>
          <span className="h-4 border-l border-line">
            <span
              className="block h-full rounded-r bg-brand"
              style={{ width: `${Math.min(100, (d.nilai / puncak) * 100)}%` }}
            />
          </span>
          <span className="text-right font-medium tabular-nums text-ink">
            {formatNumber(d.nilai)}
            {satuan}
          </span>
        </li>
      ))}
    </ul>
  );
}
