import type { ReactNode } from "react";

export const inputCls =
  "h-10 w-full rounded-xl border border-line bg-canvas px-3 text-[12.5px] text-ink outline-none transition-shadow focus:border-brand focus:ring-3 focus:ring-brand-soft";
export const textareaCls =
  "w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[12.5px] leading-relaxed text-ink outline-none transition-shadow focus:border-brand focus:ring-3 focus:ring-brand-soft";

export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}
