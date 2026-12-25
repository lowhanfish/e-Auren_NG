"use client";

import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";
import type { UserRole } from "@/types/global";

// Bupati hanya membaca dasbor dan laporan (docs/ARCHITECTURE.md bagian 3)
const PELAKSANA: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR"];

const SIPATUH_MENU: NavGroup[] = [
  {
    title: "Utama",
    items: [
      { label: "Dashboard Irban", href: "/sipatuh/dashboard", desc: "KPI & grafik 3D wilayah kerja" },
    ],
  },
  {
    title: "Operasional Pengawasan",
    items: [
      { label: "Dokumen LHP", href: "/sipatuh/lhp", desc: "Daftar LHP dari SIPATUH", roles: PELAKSANA },
      { label: "Temuan & Rekomendasi", href: "/sipatuh/temuan-rekomendasi", desc: "Kondisi, kriteria, sebab, akibat", roles: PELAKSANA, contoh: true },
      { label: "Tindak Lanjut & Verifikasi", href: "/sipatuh/tindak-lanjut", desc: "Linimasa append-only & verifikasi", roles: PELAKSANA, contoh: true },
      { label: "Surat Peringatan", href: "/sipatuh/surat-peringatan", desc: "SP1/SP2/SP3 & TTE BSrE", roles: PELAKSANA },
      { label: "Laporan Pengawasan", href: "/sipatuh/laporan", desc: "Rekap & ekspor PDF/CSV", contoh: true },
    ],
  },
  {
    title: "Master & Administrasi",
    items: [
      { label: "Unit Kerja & Irban", href: "/sipatuh/unit-kerja", desc: "Mapping OPD SIMPEG ke 5 Irban", roles: ["SUPER_ADMIN"], contoh: true },
      { label: "Master Data", href: "/sipatuh/master-data", desc: "Jenis periksa, status, template SP", roles: ["SUPER_ADMIN"], contoh: true },
      { label: "Pengguna & Aktivasi", href: "/sipatuh/pengguna", desc: "Aktivasi EGOV & role Irban", roles: ["SUPER_ADMIN"], contoh: true },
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
