"use client";

import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";

const BESTI_MENU: NavGroup[] = [
  {
    title: "Utama",
    items: [
      { label: "Dashboard SKBT", href: "/besti-konsel/dashboard", desc: "KPI & grafik 3D layanan" },
    ],
  },
  {
    title: "Layanan SKBT",
    items: [
      { label: "Pengajuan SKBT", href: "/besti-konsel/pengajuan", desc: "Form + cek temuan SIPATUH" },
      { label: "Tinjauan Permohonan", href: "/besti-konsel/permohonan", desc: "Approval berjenjang & SLA" },
      { label: "Data Temuan", href: "/besti-konsel/temuan", desc: "Read-only SIPATUH + BPK" },
      { label: "Arsip Surat SKBT", href: "/besti-konsel/surat", desc: "PDF resmi & QR code" },
      { label: "Laporan Layanan", href: "/besti-konsel/laporan", desc: "Rekap bulanan & ekspor" },
      { label: "Jejak Audit Log", href: "/besti-konsel/audit-log", desc: "Riwayat aktivitas sistem" },
    ],
  },
  {
    title: "Master & RBAC",
    items: [
      { label: "Master Entitas", href: "/besti-konsel/master/entitas", desc: "OPD, Desa & Unit Kerja" },
      { label: "Role & Hak Akses", href: "/besti-konsel/master/auth/group", desc: "Matriks RBAC dinamis" },
      { label: "Menu Dinamis", href: "/besti-konsel/master/auth/menu", desc: "Konfigurasi navigasi" },
      { label: "Persetujuan Non-ASN", href: "/besti-konsel/master/auth/registrasi", desc: "Approval akun lokal" },
      { label: "Pengguna Aktif", href: "/besti-konsel/master/auth/users", desc: "ASN EGOV & Non-ASN" },
    ],
  },
  {
    title: "Area Publik",
    items: [
      { label: "Verifikasi QR Publik", href: "/besti-konsel/verifikasi", desc: "Cek keaslian surat SKBT" },
      { label: "Registrasi Non-ASN", href: "/besti-konsel/register", desc: "Daftar Kades / Non-ASN" },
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
