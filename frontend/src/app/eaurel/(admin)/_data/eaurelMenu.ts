import {
  BarChart3,
  BookOpen,
  Boxes,
  CalendarDays,
  ChartPie,
  ClipboardList,
  FileText,
  History,
  IdCard,
  MapPinned,
  ReceiptText,
  ScanSearch,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { NavGroup } from "@/components/layout/AppShell";
import type { UserRole } from "@/types/global";

// Bupati hanya membaca dasbor dan laporan (docs/ARCHITECTURE.md bagian 3)
const PELAKSANA: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR"];
const PEMBACA: UserRole[] = [...PELAKSANA, "BUPATI"];

export const EAUREL_MENU: NavGroup[] = [
  {
    title: "Utama",
    items: [
      { label: "Dasbor Eksekutif", href: "/eaurel/dashboard", icon: BarChart3, roles: PEMBACA },
    ],
  },
  {
    title: "Rencana & Laporan",
    items: [
      { label: "PKPT Berbasis Risiko", href: "/eaurel/pkpt", icon: ClipboardList, roles: PELAKSANA },
      { label: "Agenda & Surat Tugas", href: "/eaurel/agenda-st", icon: CalendarDays, roles: PELAKSANA },
      { label: "Perencanaan Kebutuhan", href: "/eaurel/perencanaan-kebutuhan", icon: Boxes, roles: PELAKSANA },
      { label: "Laporan Berkala", href: "/eaurel/laporan-berkala", icon: FileText, roles: PEMBACA },
    ],
  },
  {
    title: "Pemeriksaan & AI",
    items: [
      { label: "Pengawasan SPJ", href: "/eaurel/pengawasan-spj", icon: ReceiptText, roles: PELAKSANA },
      { label: "AI Audit", href: "/eaurel/audit-ai", icon: ScanSearch, roles: PELAKSANA },
      { label: "Analisis Temuan", href: "/eaurel/analisis-temuan", icon: ChartPie, roles: PELAKSANA },
      { label: "SIMPEL DESA", href: "/eaurel/simpel-desa", icon: MapPinned, roles: PELAKSANA },
    ],
  },
  {
    title: "Pencegahan & Referensi",
    items: [
      { label: "Pencegahan & Integritas", href: "/eaurel/pencegahan", icon: ShieldCheck, roles: PELAKSANA },
      { label: "JDIH Pengawasan", href: "/eaurel/jdih", icon: BookOpen, roles: PELAKSANA },
    ],
  },
  {
    title: "Administrasi",
    items: [
      { label: "Pengguna & Akses", href: "/eaurel/administrasi", icon: Users, roles: ["SUPER_ADMIN", "ADMIN_MODUL"] },
      { label: "Pegawai", href: "/eaurel/administrasi/pegawai", icon: IdCard, roles: ["SUPER_ADMIN", "ADMIN_MODUL", "ADMIN_IRBAN"] },
      { label: "Riwayat Perubahan", href: "/eaurel/administrasi/riwayat", icon: History, roles: ["SUPER_ADMIN", "ADMIN_MODUL"] },
    ],
  },
];
