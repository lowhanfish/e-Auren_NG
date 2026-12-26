"use client";

import { create } from "zustand";
import { ApiError } from "@/lib/api_error";
import { fetchSecure } from "@/lib/api_secure";
import { panggilApi } from "@/lib/api";
import { namaIrban } from "@/constants/aplikasi";
import type { ApiResponse, UserProfile, UserRole } from "@/types/global";

/**
 * memeriksa: sesi belum dicek. masuk: sesi backend sah. contoh: backend mati dan
 * pengguna memilih melihat data contoh. keluar: tidak ada sesi. offline: backend mati.
 */
export type StatusSesi = "memeriksa" | "masuk" | "contoh" | "keluar" | "offline";

interface BackendUser {
  id: string;
  username: string;
  nama: string;
  nip: string | null;
  role: string;
  irban_id: string | null;
  jabatan: string | null;
  unit_kerja: string | null;
}

const PERAN: Record<string, UserRole> = {
  superadmin: "SUPER_ADMIN",
  admin_modul: "ADMIN_MODUL",
  admin_irban: "ADMIN_IRBAN",
  auditor: "AUDITOR",
  bupati: "BUPATI",
};
const KUNCI_CONTOH = "eaurel_mode_contoh";

function keProfil(u: BackendUser): UserProfile {
  const role = PERAN[u.role];
  if (!role) throw new ApiError("Peran akun Anda tidak dikenali oleh e-Aurel.", 403);
  return {
    id: u.id,
    username: u.username,
    nip: u.nip ?? undefined,
    fullName: u.nama || u.username,
    jabatan: u.jabatan ?? "",
    unitKerja: u.unit_kerja ?? "",
    role,
    irbanId: u.irban_id,
    irbanName: namaIrban(u.irban_id) || null,
    source: "EGOV",
  };
}

function profilContoh(role: UserRole): UserProfile {
  const berwilayah = role === "ADMIN_IRBAN" || role === "AUDITOR";
  return {
    id: "contoh",
    username: "contoh",
    fullName: "Pengguna Contoh",
    jabatan: "",
    unitKerja: "",
    role,
    irbanId: berwilayah ? "irban-1" : null,
    irbanName: berwilayah ? "Irban I" : null,
    source: "EGOV",
  };
}

interface AuthState {
  user: UserProfile | null;
  status: StatusSesi;
  pulihkan: () => Promise<void>;
  masuk: (identifier: string, password: string) => Promise<UserProfile>;
  masukBersama: () => Promise<UserProfile | null>;
  bukaContoh: (role: UserRole) => void;
  sesiBerakhir: () => void;
  keluar: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: "memeriksa",

  pulihkan: async () => {
    try {
      const res = await fetchSecure<BackendUser>("/auth/me");
      if (res.success) set({ user: keProfil(res.data), status: "masuk" });
      else set({ user: null, status: "keluar" });
    } catch (err) {
      if (!(err instanceof TypeError)) {
        set({ user: null, status: "keluar" });
        return;
      }
      const role = sessionStorage.getItem(KUNCI_CONTOH) as UserRole | null;
      if (role) set({ user: profilContoh(role), status: "contoh" });
      else set({ user: null, status: "offline" });
    }
  },

  /** Melempar ApiError bila ditolak backend dan TypeError bila backend tidak terjangkau. */
  masuk: async (identifier, password) => {
    const res = await panggilApi("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ identifier, password }),
    });
    let body: ApiResponse<{ user: BackendUser }>;
    try {
      body = await res.json();
    } catch {
      throw new ApiError("Respons server tidak dapat dibaca.", res.status);
    }
    if (!res.ok) throw new ApiError(body.message || "Login ditolak oleh server.", res.status);
    const user = keProfil(body.data.user);
    sessionStorage.removeItem(KUNCI_CONTOH);
    set({ user, status: "masuk" });
    return user;
  },

  /**
   * Pakai login yang masih aktif di SIPATUH atau Besti-Konsel. Null bila tidak ada;
   * ApiError bila akunnya belum diberi hak akses di e-Aurel.
   */
  masukBersama: async () => {
    const res = await panggilApi("/auth/sso", {
      method: "POST",
      credentials: "include",
    });
    if (res.status === 401) return null;
    const body: ApiResponse<{ user: BackendUser }> = await res.json();
    if (!res.ok) throw new ApiError(body.message || "Login ditolak oleh server.", res.status);
    const user = keProfil(body.data.user);
    sessionStorage.removeItem(KUNCI_CONTOH);
    set({ user, status: "masuk" });
    return user;
  },

  bukaContoh: (role) => {
    sessionStorage.setItem(KUNCI_CONTOH, role);
    set({ user: profilContoh(role), status: "contoh" });
  },

  sesiBerakhir: () => {
    sessionStorage.removeItem(KUNCI_CONTOH);
    set({ user: null, status: "keluar" });
  },

  /** Muat ulang penuh supaya data pengguna sebelumnya tidak tersisa di memori. */
  keluar: async () => {
    if (get().status === "masuk") {
      const res = await panggilApi("/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new ApiError("Server gagal mengakhiri sesi.", res.status);
    }
    sessionStorage.removeItem(KUNCI_CONTOH);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  },
}));
