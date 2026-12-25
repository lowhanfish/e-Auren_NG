"use client";

import { useQuery } from "@tanstack/react-query";
import { getAnalisisTemuan, getDashboardSummary, getLaporanBerkala } from "./ringkasanService";

export function useDashboard() {
  return useQuery({ queryKey: ["eaurel-dashboard-summary"], queryFn: getDashboardSummary });
}

export function useLaporanBerkala() {
  return useQuery({ queryKey: ["eaurel-laporan-berkala"], queryFn: getLaporanBerkala });
}

export function useAnalisisTemuan() {
  return useQuery({ queryKey: ["eaurel-analisis-temuan"], queryFn: getAnalisisTemuan });
}
