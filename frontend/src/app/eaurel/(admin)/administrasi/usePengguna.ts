"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/lib/api_error";
import { fetchWithFallback } from "@/lib/api_fallback";
import { useAuthStore } from "@/store/useAuthStore";

export interface Pengguna {
  id: string;
  egov_user_id: string;
  username: string;
  nama_display: string | null;
  nip: string | null;
  role: string;
  irban_id: string | null;
  is_active: boolean;
}

export interface AkunEgov {
  egov_user_id: string;
  username: string;
  nip: string | null;
  terdaftar: boolean;
}

export interface HakAksesInput {
  role: string;
  irban_id: string | null;
}

export const PERAN_PENGGUNA = [
  { id: "superadmin", nama: "Inspektur / Administrator Utama" },
  { id: "admin_modul", nama: "Administrator Modul" },
  { id: "admin_irban", nama: "Admin Irban" },
  { id: "auditor", nama: "Auditor" },
  { id: "bupati", nama: "Bupati" },
];

/** Administrator modul tidak bisa mengatur sesama administrator; server juga menolaknya. */
export function useBolehAtur() {
  const utama = useAuthStore((s) => s.user?.role) === "SUPER_ADMIN";
  return (peran: string) => utama || (peran !== "superadmin" && peran !== "admin_modul");
}

const KEY = ["administrasi-pengguna"];

/** Hak akses tidak punya versi contoh yang bisa diubah: tanpa server, perubahan ditolak. */
const tolakOffline = (): never => {
  throw new ApiError("Server tidak terjangkau. Perubahan tidak disimpan.", 0);
};

export function useDaftarPengguna() {
  return useQuery({
    queryKey: KEY,
    queryFn: () =>
      fetchWithFallback<Pengguna[]>("/administrasi/pengguna", undefined, () => [
        {
          id: "contoh",
          egov_user_id: "0",
          username: "contoh.auditor",
          nama_display: "Auditor Contoh",
          nip: null,
          role: "auditor",
          irban_id: "irban-1",
          is_active: true,
        },
      ]),
  });
}

export function useCariEgov(q: string) {
  return useQuery({
    queryKey: ["administrasi-akun-egov", q],
    enabled: q.length >= 3,
    retry: false,
    queryFn: () =>
      fetchWithFallback<AkunEgov[]>(
        `/administrasi/akun-egov?q=${encodeURIComponent(q)}`,
        undefined,
        tolakOffline,
      ),
  });
}

export function useSimpanPengguna(onSelesai: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id?: string;
      body: HakAksesInput & { egov_user_id?: string; is_active?: boolean };
    }) =>
      fetchWithFallback<Pengguna>(
        id ? `/administrasi/pengguna/${encodeURIComponent(id)}` : "/administrasi/pengguna",
        { method: id ? "PUT" : "POST", body: JSON.stringify(body) },
        tolakOffline,
      ),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.invalidateQueries({ queryKey: ["administrasi-akun-egov"] });
      toast.success(id ? "Hak akses diperbarui." : "Pengguna didaftarkan.");
      onSelesai();
    },
    onError: (err) => toast.error(err.message),
  });
}
