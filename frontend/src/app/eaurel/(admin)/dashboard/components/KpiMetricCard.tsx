import type { LucideIcon } from "lucide-react";

interface KpiMetricCardProps {
  label: string;
  value: string;
  sub: string;
  icon: LucideIcon;
  trend?: string;
}

export function KpiMetricCard({ label, value, sub, icon: Icon, trend }: KpiMetricCardProps) {
  return (
    <div className="ea-card ea-card-hover relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
            {label}
          </p>
          <p className="mt-2 text-2xl font-black tracking-[-0.03em] text-ink sm:text-[26px]">
            {value}
          </p>
          <p className="mt-1 text-xs text-muted">{sub}</p>
        </div>
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-brand/30 bg-brand-soft text-brand">
          <Icon size={22} strokeWidth={1.9} />
        </div>
      </div>
      {trend && (
        <div className="mt-3.5 border-t border-line pt-2.5 text-[11px] font-bold text-brand">
          {trend}
        </div>
      )}
    </div>
  );
}
