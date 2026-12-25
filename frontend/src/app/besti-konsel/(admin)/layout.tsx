"use client";

import type { ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";
import type { UserRole } from "@/types/global";

const PEMIMPIN: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR", "BUPATI"];
const VERIFIKATOR: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR"];
const ADMIN: UserRole[] = ["SUPER_ADMIN"];

const BESTI_MENU: NavGroup[] = [
  {
    title: "Utama",
    items: [
      { label: "Dashboard SKBT", href: "/besti-konsel/dashboard", desc: "Statistik layanan", roles: PEMIMPIN },
    ],
  },
  {
    title: "Layanan SKBT",
    items: [
      { label: "Pengajuan SKBT", href: "/besti-konsel/pengajuan", desc: "Tahapan & tautan pengajuan" },
      { label: "Tinjauan Permohonan", href: "/besti-konsel/permohonan", desc: "Approval berjenjang & SLA", roles: VERIFIKATOR, contoh: true },
      { label: "Data Temuan", href: "/besti-konsel/temuan", desc: "Read-only SIPATUH + BPK", roles: VERIFIKATOR, contoh: true },
      { label: "Arsip Surat SKBT", href: "/besti-konsel/surat", desc: "PDF resmi & QR code", roles: VERIFIKATOR, contoh: true },
      { label: "Laporan Layanan", href: "/besti-konsel/laporan", desc: "Rekap bulanan & ekspor", roles: PEMIMPIN, contoh: true },
      { label: "Jejak Audit Log", href: "/besti-konsel/audit-log", desc: "Riwayat aktivitas sistem", roles: ADMIN, contoh: true },
    ],
  },
  {
    title: "Master & RBAC",
    items: [
      { label: "Master Entitas", href: "/besti-konsel/master/entitas", desc: "OPD, Desa & Unit Kerja", roles: ADMIN, contoh: true },
      { label: "Role & Hak Akses", href: "/besti-konsel/master/auth/group", desc: "Matriks RBAC dinamis", roles: ADMIN, contoh: true },
      { label: "Menu Dinamis", href: "/besti-konsel/master/auth/menu", desc: "Konfigurasi navigasi", roles: ADMIN, contoh: true },
      { label: "Persetujuan Non-ASN", href: "/besti-konsel/master/auth/registrasi", desc: "Approval akun lokal", roles: ADMIN, contoh: true },
      { label: "Pengguna Aktif", href: "/besti-konsel/master/auth/users", desc: "ASN EGOV & Non-ASN", roles: ADMIN, contoh: true },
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
