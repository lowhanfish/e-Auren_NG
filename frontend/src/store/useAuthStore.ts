"use client";

import { create } from "zustand";
import type { UserProfile, UserRole } from "@/types/global";

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loginDemo: (role?: UserRole, username?: string) => void;
  logout: () => void;
}

const DEMO_USERS: Record<UserRole, UserProfile> = {
  SUPER_ADMIN: {
    id: "usr-001",
    username: "administrator",
    nip: "197805122005011002",
    fullName: "Inspektur Daerah",
    jabatan: "Inspektur Daerah Kab. Konawe Selatan",
    unitKerja: "Inspektorat Daerah",
    role: "SUPER_ADMIN",
    source: "EGOV",
  },
  ADMIN_IRBAN: {
    id: "usr-002",
    username: "irban1.konsel",
    nip: "198403192010011008",
    fullName: "Andi Pratama, S.E., M.Si.",
    jabatan: "Inspektur Pembantu Wilayah I",
    unitKerja: "Inspektorat Daerah",
    role: "ADMIN_IRBAN",
    irbanId: "irban-1",
    irbanName: "Irban I",
    source: "EGOV",
  },
  AUDITOR: {
    id: "usr-003",
    username: "auditor.konsel",
    nip: "199107222015032004",
    fullName: "Siti Rahmawati, S.Ak.",
    jabatan: "Auditor Ahli Muda",
    unitKerja: "Inspektorat Daerah",
    role: "AUDITOR",
    irbanId: "irban-2",
    irbanName: "Irban II",
    source: "EGOV",
  },
  BUPATI: {
    id: "usr-004",
    username: "bupati.konsel",
    fullName: "Irham Kalenggo, S.Sos., M.Si.",
    jabatan: "Bupati Konawe Selatan",
    unitKerja: "Pemerintah Kabupaten Konawe Selatan",
    role: "BUPATI",
    source: "EGOV",
  },
  PEMOHON_ASN: {
    id: "usr-005",
    username: "asn.pemohon",
    nip: "198911102014021003",
    fullName: "Budi Santoso, S.Sos.",
    jabatan: "Analis Kebijakan Ahli Pertama",
    unitKerja: "Dinas Komunikasi dan Informatika",
    role: "PEMOHON_ASN",
    source: "EGOV",
  },
  PEMOHON_NON_ASN: {
    id: "usr-006",
    username: "kades.andoolo",
    fullName: "H. La Ode Jamal",
    jabatan: "Kepala Desa",
    unitKerja: "Pemerintah Desa Andoolo",
    role: "PEMOHON_NON_ASN",
    source: "LOCAL_BESTI",
  },
};

export const useAuthStore = create<AuthState>((set) => ({
  // Start with SUPER_ADMIN demo session so direct dashboard previews work smoothly
  user: DEMO_USERS.SUPER_ADMIN,
  isAuthenticated: true,
  loginDemo: (role = "SUPER_ADMIN", username) => {
    const base = DEMO_USERS[role] ?? DEMO_USERS.SUPER_ADMIN;
    set({
      user: username ? { ...base, username } : base,
      isAuthenticated: true,
    });
  },
  logout: () => set({ user: null, isAuthenticated: false }),
}));
