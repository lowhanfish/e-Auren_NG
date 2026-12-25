import type { NavGroup } from "@/components/layout/AppShell";
import type { UserRole } from "@/types/global";

// Bupati hanya membaca dasbor dan laporan (docs/ARCHITECTURE.md bagian 3)
const PELAKSANA: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR"];
const PEMBACA: UserRole[] = [...PELAKSANA, "BUPATI"];

export const EAUREL_MENU: NavGroup[] = [
  {
    title: "Utama",
    items: [
      { label: "Dasbor Eksekutif", href: "/eaurel/dashboard", desc: "Ringkasan & grafik 3D", roles: PEMBACA },
    ],
  },
  {
    title: "Rencana & Laporan",
    items: [
      { label: "PKPT Berbasis Risiko", href: "/eaurel/pkpt", desc: "Rencana audit setahun", roles: PELAKSANA },
      { label: "Agenda & Surat Tugas", href: "/eaurel/agenda-st", desc: "Jadwal & penugasan tim", roles: PELAKSANA },
      { label: "Laporan Berkala", href: "/eaurel/laporan-berkala", desc: "Ringkasan untuk Bupati", roles: PEMBACA },
    ],
  },
  {
    title: "Pemeriksaan & AI",
    items: [
      { label: "Pengawasan Bulanan (SPJ)", href: "/eaurel/pengawasan-spj", desc: "Periksa SPJ dari OPD", roles: PELAKSANA },
      { label: "Audit Awal Otomatis", href: "/eaurel/audit-ai", desc: "Analisis dibantu Gemini AI", roles: PELAKSANA },
      { label: "Analisis Temuan", href: "/eaurel/analisis-temuan", desc: "Read-only dari SIPATUH", roles: PELAKSANA },
      { label: "SIMPEL DESA", href: "/eaurel/simpel-desa", desc: "Risiko & pengawasan desa", roles: PELAKSANA, contoh: true },
    ],
  },
  {
    title: "Pencegahan & Referensi",
    items: [
      { label: "Pencegahan & Integritas", href: "/eaurel/pencegahan", desc: "MCSP, SPI, UPG, SAKIP, SPIP", roles: PELAKSANA, contoh: true },
      { label: "JDIH Pengawasan", href: "/eaurel/jdih", desc: "Regulasi pengawasan", roles: PELAKSANA },
    ],
  },
  {
    title: "Administrasi",
    items: [
      { label: "Pengguna & Akses", href: "/eaurel/administrasi", desc: "Peran & wilayah Irban", roles: ["SUPER_ADMIN", "ADMIN_MODUL"] },
    ],
  },
];
