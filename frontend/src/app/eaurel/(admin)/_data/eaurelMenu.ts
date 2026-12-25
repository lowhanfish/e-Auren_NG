import type { NavGroup } from "@/components/layout/AppShell";

export const EAUREL_MENU: NavGroup[] = [
  {
    title: "Utama",
    items: [
      { label: "Dasbor Eksekutif", href: "/eaurel/dashboard", desc: "Ringkasan & grafik 3D" },
    ],
  },
  {
    title: "Rencana & Laporan",
    items: [
      { label: "PKPT Berbasis Risiko", href: "/eaurel/pkpt", desc: "Rencana audit setahun" },
      { label: "Agenda & Surat Tugas", href: "/eaurel/agenda-st", desc: "Jadwal & penugasan tim" },
      { label: "Laporan Berkala", href: "/eaurel/laporan-berkala", desc: "Ringkasan untuk Bupati" },
    ],
  },
  {
    title: "Pemeriksaan & AI",
    items: [
      { label: "Pengawasan Bulanan (SPJ)", href: "/eaurel/pengawasan-spj", desc: "Periksa SPJ dari OPD" },
      { label: "Audit Awal Otomatis", href: "/eaurel/audit-ai", desc: "Analisis dibantu Gemini AI" },
      { label: "Analisis Temuan", href: "/eaurel/analisis-temuan", desc: "Read-only dari SIPATUH" },
      { label: "SIMPEL DESA", href: "/eaurel/simpel-desa", desc: "Risiko & pengawasan desa" },
    ],
  },
  {
    title: "Pencegahan & Referensi",
    items: [
      { label: "Pencegahan & Integritas", href: "/eaurel/pencegahan", desc: "MCSP, SPI, UPG, SAKIP, SPIP" },
      { label: "JDIH Pengawasan", href: "/eaurel/jdih", desc: "Regulasi & basis RAG" },
    ],
  },
  {
    title: "Administrasi",
    items: [
      { label: "Pengguna & Akses", href: "/eaurel/administrasi", desc: "SSO EGOV & Irban scoping" },
    ],
  },
];
