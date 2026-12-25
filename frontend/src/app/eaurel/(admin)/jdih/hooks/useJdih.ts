"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createJdih, deleteJdih, listJdih } from "../services/jdihService";

const KEY = ["eaurel-jdih"];

export function useJdihList() {
  return useQuery({ queryKey: KEY, queryFn: listJdih });
}

export function useCreateJdih() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createJdih,
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Disimpan sementara (mode contoh)" : "Regulasi berhasil ditambahkan");
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useDeleteJdih() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteJdih,
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Dihapus dari data contoh" : "Regulasi berhasil dihapus");
    },
    onError: (err) => toast.error(err.message),
  });
}
