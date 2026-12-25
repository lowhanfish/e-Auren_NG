import type { ReactNode } from "react";

export const inputCls =
  "h-10 w-full rounded-xl border border-line bg-canvas px-3 text-xs text-ink outline-none focus:border-brand";
export const textareaCls =
  "w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs leading-relaxed text-ink outline-none focus:border-brand";

export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold text-muted">{label}</span>
      {children}
    </label>
  );
}
