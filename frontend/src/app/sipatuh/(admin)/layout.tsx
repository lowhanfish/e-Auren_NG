"use client";

import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";

const SIPATUH_MENU: NavGroup[] = [
  {
    title: "Pengawasan TLHP",
    items: [
      { label: "Dashboard Irban", href: "/sipatuh/dashboard", desc: "KPI & grafik 3D TLHP" },
      { label: "Dokumen LHP", href: "/sipatuh/lhp", desc: "LHP, Temuan & Rekomendasi" },
    ],
  },
];

export default function SipatuhAdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell
      appName="SIPATUH"
      appSubtitle="Pemantauan LHP & TLHP · 5 Irban"
      groups={SIPATUH_MENU}
    >
      {children}
    </AppShell>
  );
}
