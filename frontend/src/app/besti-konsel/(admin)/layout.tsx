"use client";

import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";

const BESTI_MENU: NavGroup[] = [
  {
    title: "Layanan SKBT",
    items: [
      { label: "Pengajuan SKBT", href: "/besti-konsel/pengajuan", desc: "Cek temuan otomatis SIPATUH" },
      { label: "Verifikasi QR Publik", href: "/besti-konsel/verifikasi", desc: "Halaman cek keaslian surat" },
      { label: "Registrasi Non-ASN", href: "/besti-konsel/register", desc: "Khusus Kades / Non-ASN" },
    ],
  },
];

export default function BestiAdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell
      appName="Besti-Konsel"
      appSubtitle="Bebas Temuan Inspektorat (SKBT)"
      groups={BESTI_MENU}
    >
      {children}
    </AppShell>
  );
}
