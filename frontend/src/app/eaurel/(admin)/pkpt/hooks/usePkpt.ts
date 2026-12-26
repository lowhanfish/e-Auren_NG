"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createPkpt, deletePkpt, listPkpt, listPkptRujukan, updatePkpt } from "../services/pkptService";
import type { PkptInput } from "../types";

const KEY = ["eaurel-pkpt"];

export function usePkptList(tahun: number) {
  return useQuery({ queryKey: [...KEY, tahun], queryFn: () => listPkpt(tahun) });
}

export function usePkptRujukan(tahun: number) {
  return useQuery({
    queryKey: [...KEY, "rujukan", tahun],
    queryFn: () => listPkptRujukan(tahun),
  });
}

export function useCreatePkpt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PkptInput) => createPkpt(input),
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Ditambahkan ke data contoh" : "Kegiatan PKPT berhasil ditambahkan");
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useUpdatePkpt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: PkptInput }) => updatePkpt(id, input),
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Diperbarui di data contoh" : "Kegiatan PKPT berhasil diperbarui");
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useDeletePkpt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePkpt(id),
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Dihapus dari data contoh" : "Kegiatan PKPT berhasil dihapus");
    },
    onError: (err) => toast.error(err.message),
  });
}
