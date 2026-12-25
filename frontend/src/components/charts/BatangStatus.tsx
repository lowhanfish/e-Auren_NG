import { formatNumber } from "@/utilities/format";

export interface StatusItem {
  label: string;
  nilai: number;
  warna: string;
}

/** Komposisi status dalam satu batang, dengan rincian angka di bawahnya. */
export function BatangStatus({ data }: { data: StatusItem[] }) {
  const total = data.reduce((n, d) => n + d.nilai, 0) || 1;
  const persen = (n: number) => `${formatNumber(Math.round((n / total) * 1000) / 10)}%`;
  return (
    <div>
      <div className="flex h-5 gap-0.5 overflow-hidden rounded">
        {data
          .filter((d) => d.nilai > 0)
          .map((d) => (
            <span
              key={d.label}
              title={`${d.label}: ${formatNumber(d.nilai)} (${persen(d.nilai)})`}
              style={{ width: `${(d.nilai / total) * 100}%`, background: d.warna }}
            />
          ))}
      </div>
      <table className="mt-4 w-full text-xs">
        <tbody className="divide-y divide-line">
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row" className="py-2 text-left font-normal text-ink">
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block h-2.5 w-2.5 rounded-sm"
                  style={{ background: d.warna }}
                />
                {d.label}
              </th>
              <td className="py-2 text-right font-medium tabular-nums">{formatNumber(d.nilai)}</td>
              <td className="w-16 py-2 text-right tabular-nums text-muted">{persen(d.nilai)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
