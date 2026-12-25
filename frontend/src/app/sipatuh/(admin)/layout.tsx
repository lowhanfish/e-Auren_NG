import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";
import type { UserRole } from "@/types/global";

const PELAKSANA: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR"];

const SIPATUH_MENU: NavGroup[] = [
  {
    title: "Ringkasan",
    items: [
      { label: "Dasbor", href: "/sipatuh/dashboard" },
      { label: "Laporan", href: "/sipatuh/laporan", contoh: true },
    ],
  },
  {
    title: "Hasil pengawasan",
    items: [
      { label: "LHP", href: "/sipatuh/lhp", roles: PELAKSANA },
      {
        label: "Temuan dan rekomendasi",
        href: "/sipatuh/temuan-rekomendasi",
        roles: PELAKSANA,
        contoh: true,
      },
      { label: "Tindak lanjut", href: "/sipatuh/tindak-lanjut", roles: PELAKSANA, contoh: true },
      { label: "Surat peringatan", href: "/sipatuh/surat-peringatan", roles: PELAKSANA },
    ],
  },
  {
    title: "Pengaturan",
    items: [
      {
        label: "Unit kerja dan Irban",
        href: "/sipatuh/unit-kerja",
        roles: ["SUPER_ADMIN"],
        contoh: true,
      },
      {
        label: "Data master",
        href: "/sipatuh/master-data",
        roles: ["SUPER_ADMIN"],
        contoh: true,
      },
      { label: "Pengguna", href: "/sipatuh/pengguna", roles: ["SUPER_ADMIN"], contoh: true },
    ],
  },
];

export default function SipatuhAdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell appName="SIPATUH" groups={SIPATUH_MENU}>
      {children}
    </AppShell>
  );
}
