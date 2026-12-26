import type { LucideIcon } from "lucide-react";

export type Nada = "biru" | "hijau" | "kuning" | "merah";

/** Kartu angka. Bentuk dan warnanya mengikuti `.admin-metric` di SIPATUH dan Besti-Konsel. */
export function Metric({
  label,
  value,
  sub,
  icon: Icon,
  nada = "biru",
}: {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  nada?: Nada;
}) {
  return (
    <div className="ea-card ea-metric">
      <div className="flex items-start justify-between gap-3">
        <p className="ea-metric-label">{label}</p>
        <span className={`ea-metric-ikon ea-nada-${nada}`}>
          <Icon aria-hidden size={16} />
        </span>
      </div>
      <p className="ea-metric-nilai">{value}</p>
      {sub && <p className="text-[11px] leading-relaxed text-muted">{sub}</p>}
    </div>
  );
}
