import type { Bar3DItem } from "@/components/charts/Chart3DBar";
import type { Donut3DSlice } from "@/components/charts/Chart3DDonut";
import type { AreaPoint } from "@/components/charts/Chart3DArea";

export interface DashboardSummary {
  totalPkpt: number;
  totalAnggaran: number;
  totalHariOrang: number;
  rataRealisasi: number;
  tlhpSelesaiPct: number;
  draftAiCount: number;
  pkptPerJenis: Bar3DItem[];
  tlhpStatus: Donut3DSlice[];
  trenPenyerapan: AreaPoint[];
  aktivitasTerbaru: {
    id: string;
    judul: string;
    sumber: "e-Aurel" | "SIPATUH" | "Gemini AI" | "Besti-Konsel";
    waktu: string;
    status: "Selesai" | "Proses" | "Draft AI" | "Terlambat";
  }[];
}
