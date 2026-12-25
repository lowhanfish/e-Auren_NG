import type { NavGroup } from "@/components/layout/AppShell";
import type { UserRole } from "@/types/global";

// Bupati hanya membaca dasbor dan laporan (docs/ARCHITECTURE.md bagian 3)
const PELAKSANA: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR"];

export const EAUREL_MENU: NavGroup[] = [
  {
    title: "Ringkasan",
    items: [
      { label: "Dasbor", href: "/eaurel/dashboard" },
      { label: "Laporan berkala", href: "/eaurel/laporan-berkala" },
    ],
  },
  {
    title: "Perencanaan",
    items: [
      { label: "PKPT", href: "/eaurel/pkpt", roles: PELAKSANA },
      { label: "Agenda dan surat tugas", href: "/eaurel/agenda-st", roles: PELAKSANA },
    ],
  },
  {
    title: "Pemeriksaan",
    items: [
      { label: "Pengawasan SPJ", href: "/eaurel/pengawasan-spj", roles: PELAKSANA },
      { label: "Audit awal", href: "/eaurel/audit-ai", roles: PELAKSANA },
      { label: "Analisis temuan", href: "/eaurel/analisis-temuan", roles: PELAKSANA },
      { label: "SIMPEL DESA", href: "/eaurel/simpel-desa", roles: PELAKSANA, contoh: true },
    ],
  },
  {
    title: "Pencegahan dan rujukan",
    items: [
      { label: "Pencegahan", href: "/eaurel/pencegahan", roles: PELAKSANA, contoh: true },
      { label: "JDIH pengawasan", href: "/eaurel/jdih", roles: PELAKSANA },
    ],
  },
  {
    title: "Pengaturan",
    items: [{ label: "Pengguna", href: "/eaurel/administrasi", roles: ["SUPER_ADMIN"] }],
  },
];
