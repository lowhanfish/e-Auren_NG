"use client";

import { create } from "zustand";
import type { ThemeMode, ThemePalette } from "@/types/global";

interface ThemeState {
  mode: ThemeMode;
  palette: ThemePalette;
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
  hydrate: () => void;
}

const MODE_KEY = "eaurel_theme";
const PALETTE_KEY = "eaurel_palette";

export const PALETTE_OPTIONS: { id: ThemePalette; label: string; swatch: string }[] = [
  { id: "inspektorat", label: "Inspektorat", swatch: "#1b5583" },
  { id: "blue", label: "Biru", swatch: "#0ea5e9" },
  { id: "gold", label: "Emas", swatch: "#d4af6a" },
  { id: "silver", label: "Perak", swatch: "#94a3b8" },
  { id: "amber", label: "Kuning", swatch: "#f6e05e" },
  { id: "green", label: "Hijau", swatch: "#10b981" },
  { id: "maroon", label: "Maroon", swatch: "#7f1d2d" },
];

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "light",
  palette: "inspektorat",
  setMode: (mode) => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", mode);
      try {
        localStorage.setItem(MODE_KEY, mode);
      } catch {}
    }
    set({ mode });
  },
  setPalette: (palette) => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-palette", palette);
      try {
        localStorage.setItem(PALETTE_KEY, palette);
      } catch {}
    }
    set({ palette });
  },
  hydrate: () => {
    if (typeof document === "undefined") return;
    let mode = get().mode;
    let palette = get().palette;
    try {
      const savedMode = localStorage.getItem(MODE_KEY) as ThemeMode | null;
      const savedPalette = localStorage.getItem(PALETTE_KEY) as ThemePalette | null;
      if (savedMode === "light" || savedMode === "dark") mode = savedMode;
      if (savedPalette && PALETTE_OPTIONS.some((p) => p.id === savedPalette)) {
        palette = savedPalette;
      }
    } catch {}
    document.documentElement.setAttribute("data-theme", mode);
    document.documentElement.setAttribute("data-palette", palette);
    set({ mode, palette });
  },
}));
