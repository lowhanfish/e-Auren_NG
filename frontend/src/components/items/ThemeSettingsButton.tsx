"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Palette, Settings, Sun } from "lucide-react";
import { PALETTE_OPTIONS, useThemeStore } from "@/store/useThemeStore";

/** Tombol yang sama dengan pengalih tema di SIPATUH dan Besti-Konsel. */
export function TombolMode() {
  const { mode, setMode } = useThemeStore();
  const terang = mode === "light";
  const label = terang ? "Aktifkan mode dark" : "Aktifkan mode light";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setMode(terang ? "dark" : "light")}
      className="inline-flex h-[38px] shrink-0 cursor-pointer items-center gap-[7px] rounded-[11px] border border-line bg-brand-soft px-[11px] text-[11px] font-semibold text-brand"
    >
      {terang ? <Moon aria-hidden size={17} /> : <Sun aria-hidden size={17} />}
      <span>{terang ? "Dark" : "Light"}</span>
    </button>
  );
}

/** `hanyaWarna` dipakai bila TombolMode sudah ada di sebelahnya. */
export function ThemeSettingsButton({ hanyaWarna = false }: { hanyaWarna?: boolean }) {
  const Ikon = hanyaWarna ? Palette : Settings;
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
        aria-label={hanyaWarna ? "Nuansa warna" : "Pengaturan tema dan warna"}
        title={hanyaWarna ? "Nuansa warna" : "Pengaturan tema & warna"}
        className="inline-flex size-[38px] items-center justify-center rounded-[11px] border border-line bg-brand-soft text-brand transition-colors hover:border-brand cursor-pointer"
      >
        <Ikon size={16} />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 rounded-2xl border border-line bg-surface p-3.5 shadow-2xl">
          {!hanyaWarna && (
            <>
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
            </>
          )}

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
