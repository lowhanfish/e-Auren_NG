"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createPkpt, deletePkpt, listPkpt, updatePkpt } from "../services/pkptService";
import type { PkptInput } from "../types";

const KEY = ["eaurel-pkpt"];

export function usePkptList() {
  return useQuery({ queryKey: KEY, queryFn: listPkpt });
}

export function useCreatePkpt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PkptInput) => createPkpt(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Kegiatan PKPT berhasil ditambahkan");
    },
  });
}

export function useUpdatePkpt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: PkptInput }) => updatePkpt(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Kegiatan PKPT berhasil diperbarui");
    },
  });
}

export function useDeletePkpt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePkpt(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success("Kegiatan PKPT berhasil dihapus");
    },
  });
}
