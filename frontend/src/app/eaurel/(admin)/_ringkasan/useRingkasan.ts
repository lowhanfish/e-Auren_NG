"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getAnalisisTemuan,
  getDashboardSummary,
  getLaporanBerkala,
  ubahStatusLaporan,
} from "./ringkasanService";
import type { StatusLaporan } from "./types";

const KUNCI_LAPORAN = "eaurel-laporan-berkala";

export function useDashboard() {
  return useQuery({ queryKey: ["eaurel-dashboard-summary"], queryFn: getDashboardSummary });
}

export function useLaporanBerkala(tahun: number) {
  return useQuery({
    queryKey: [KUNCI_LAPORAN, tahun],
    queryFn: () => getLaporanBerkala(tahun),
  });
}

export function useUbahStatusLaporan(tahun: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ triwulan, status }: { triwulan: number; status: StatusLaporan }) =>
      ubahStatusLaporan(tahun, triwulan, status),
    onSuccess: (_, { status }) => toast.success(`Status laporan menjadi ${status}`),
    onError: (err) => toast.error(err.message),
    onSettled: () => qc.invalidateQueries({ queryKey: [KUNCI_LAPORAN] }),
  });
}

export function useAnalisisTemuan() {
  return useQuery({ queryKey: ["eaurel-analisis-temuan"], queryFn: getAnalisisTemuan });
}
