import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";
import type { UserRole } from "@/types/global";

const PEMIMPIN: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR", "BUPATI"];
const VERIFIKATOR: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR"];
const ADMIN: UserRole[] = ["SUPER_ADMIN"];

const BESTI_MENU: NavGroup[] = [
  {
    title: "Layanan SKBT",
    items: [
      { label: "Dasbor", href: "/besti-konsel/dashboard", roles: PEMIMPIN },
      { label: "Pengajuan SKBT", href: "/besti-konsel/pengajuan" },
      {
        label: "Tinjauan permohonan",
        href: "/besti-konsel/permohonan",
        roles: VERIFIKATOR,
        contoh: true,
      },
      { label: "Data temuan", href: "/besti-konsel/temuan", roles: VERIFIKATOR, contoh: true },
      { label: "Arsip surat", href: "/besti-konsel/surat", roles: VERIFIKATOR, contoh: true },
      { label: "Laporan", href: "/besti-konsel/laporan", roles: PEMIMPIN, contoh: true },
    ],
  },
  {
    title: "Pengaturan",
    items: [
      { label: "OPD dan desa", href: "/besti-konsel/master/entitas", roles: ADMIN, contoh: true },
      {
        label: "Pendaftaran non-ASN",
        href: "/besti-konsel/master/auth/registrasi",
        roles: ADMIN,
        contoh: true,
      },
      {
        label: "Pengguna",
        href: "/besti-konsel/master/auth/users",
        roles: ADMIN,
        contoh: true,
      },
      { label: "Peran", href: "/besti-konsel/master/auth/group", roles: ADMIN, contoh: true },
      { label: "Menu", href: "/besti-konsel/master/auth/menu", roles: ADMIN, contoh: true },
      { label: "Riwayat aktivitas", href: "/besti-konsel/audit-log", roles: ADMIN, contoh: true },
    ],
  },
];

export default function BestiAdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell appName="Besti-Konsel" groups={BESTI_MENU}>
      {children}
    </AppShell>
  );
}
