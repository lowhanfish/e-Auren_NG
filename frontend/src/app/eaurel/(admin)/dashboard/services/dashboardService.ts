import type { DashboardSummary } from "../types";

export async function getDashboardSummary(): Promise<DashboardSummary> {
  // Frontend preview mock — ready to swap with fetchSecure<DashboardSummary>("/dashboard/summary")
  return {
    totalPkpt: 24,
    totalAnggaran: 4_040_000_000,
    totalHariOrang: 5884,
    rataRealisasi: 64,
    tlhpSelesaiPct: 92,
    draftAiCount: 7,
    pkptPerJenis: [
      { label: "Ketaatan", value: 6, sublabel: "Audit Ketaatan" },
      { label: "Reviu", value: 5, sublabel: "Reviu LKPD/RKA" },
      { label: "Kinerja", value: 3, sublabel: "Audit Kinerja" },
      { label: "Investigasi", value: 2, sublabel: "Irban Khusus" },
      { label: "Probity", value: 3, sublabel: "Proyek Strategis" },
      { label: "Monev", value: 5, sublabel: "TLHP & Asistensi" },
    ],
    tlhpStatus: [
      { label: "Sesuai", value: 142, color: "#10b981" },
      { label: "Dalam Proses", value: 28, color: "#f59e0b" },
      { label: "Belum TL", value: 12, color: "#f43f5e" },
      { label: "TPTD", value: 4, color: "#64748b" },
    ],
    trenPenyerapan: [
      { label: "Jan", value: 12 },
      { label: "Feb", value: 24 },
      { label: "Mar", value: 38 },
      { label: "Apr", value: 49 },
      { label: "Mei", value: 56 },
      { label: "Jun", value: 64 },
    ],
    aktivitasTerbaru: [
      {
        id: "act-1",
        judul: "Audit Awal AI selesai: SPJ Triwulan II Dinas Kesehatan (3 catatan risiko sedang)",
        sumber: "Gemini AI",
        waktu: "12 menit lalu",
        status: "Draft AI",
      },
      {
        id: "act-2",
        judul: "Sinkronisasi status LHP #04/LHP/2026 dari SIPATUH berhasil ditarik",
        sumber: "SIPATUH",
        waktu: "1 jam lalu",
        status: "Selesai",
      },
      {
        id: "act-3",
        judul: "Surat Tugas ST-700/118/2026 untuk Probity Audit 5 Proyek Strategis diterbitkan",
        sumber: "e-Aurel",
        waktu: "3 jam lalu",
        status: "Proses",
      },
      {
        id: "act-4",
        judul: "Permohonan SKBT #SKBT-2026-0042 lolos cek bebas temuan SIPATUH",
        sumber: "Besti-Konsel",
        waktu: "Hari ini, 09:15",
        status: "Selesai",
      },
    ],
  };
}
