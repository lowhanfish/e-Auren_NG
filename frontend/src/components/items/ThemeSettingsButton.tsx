"use client";

import { useEffect, useRef, useState } from "react";
import { Settings } from "lucide-react";
import { PALETTE_OPTIONS, useThemeStore } from "@/store/useThemeStore";

export function ThemeSettingsButton() {
  const { mode, palette, setMode, setPalette } = useThemeStore();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Pengaturan tema dan warna"
        title="Pengaturan tema & warna"
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-brand-soft text-brand transition-colors hover:border-brand cursor-pointer"
      >
        <Settings size={16} className={open ? "rotate-45 transition-transform" : "transition-transform"} />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 rounded-2xl border border-line bg-surface p-3.5 shadow-2xl">
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
            Mode Tampilan
          </p>
          <div className="mb-3.5 grid grid-cols-2 gap-1.5">
            {(["light", "dark"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  mode === m
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-line bg-canvas text-muted hover:text-ink"
                }`}
              >
                {m === "light" ? "Terang" : "Gelap"}
              </button>
            ))}
          </div>

          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
            Nuansa Warna
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {PALETTE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPalette(opt.id)}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  palette === opt.id
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-line bg-canvas text-ink hover:border-brand/60"
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                  style={{ background: opt.swatch }}
                />
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
