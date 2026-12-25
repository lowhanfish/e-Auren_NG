"use client";

import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";

const SIPATUH_MENU: NavGroup[] = [
  {
    title: "Utama",
    items: [
      { label: "Dashboard Irban", href: "/sipatuh/dashboard", desc: "KPI & grafik 3D wilayah kerja" },
      { label: "Dashboard Pimpinan", href: "/sipatuh/dashboard-pimpinan", desc: "Ringkasan Inspektur & Bupati" },
    ],
  },
  {
    title: "Operasional Pengawasan",
    items: [
      { label: "Dokumen LHP", href: "/sipatuh/lhp", desc: "Input LHP + tarik ref. ST e-Aurel" },
      { label: "Temuan & Rekomendasi", href: "/sipatuh/temuan-rekomendasi", desc: "Kondisi, kriteria, sebab, akibat" },
      { label: "Tindak Lanjut & Verifikasi", href: "/sipatuh/tindak-lanjut", desc: "Linimasa append-only & verifikasi" },
      { label: "Surat Peringatan", href: "/sipatuh/surat-peringatan", desc: "SP1/SP2/SP3 & TTE BSrE" },
      { label: "Laporan Pengawasan", href: "/sipatuh/laporan", desc: "Rekap & ekspor PDF/CSV" },
    ],
  },
  {
    title: "Master & Administrasi",
    items: [
      { label: "Unit Kerja & Irban", href: "/sipatuh/unit-kerja", desc: "Mapping OPD SIMPEG ke 5 Irban" },
      { label: "Master Data", href: "/sipatuh/master-data", desc: "Jenis periksa, status, template SP" },
      { label: "Pengguna & Aktivasi", href: "/sipatuh/pengguna", desc: "Aktivasi EGOV & role Irban" },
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
