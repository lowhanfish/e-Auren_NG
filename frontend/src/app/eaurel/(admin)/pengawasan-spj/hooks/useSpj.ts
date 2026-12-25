"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createSpj, listSpj, updateSpj } from "../services/spjService";
import type { SpjInput } from "../types";

const KEY = ["eaurel-spj"];

export function useSpjList() {
  return useQuery({ queryKey: KEY, queryFn: listSpj });
}

export function useSaveSpj() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: SpjInput }) =>
      id ? updateSpj(id, input) : createSpj(input),
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Disimpan sementara (mode contoh)" : "Dokumen SPJ berhasil disimpan");
    },
    onError: (err) => toast.error(err.message),
  });
}
