"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createAgendaSt,
  deleteAgendaSt,
  listAgendaSt,
  updateAgendaSt,
} from "../services/agendaStService";
import type { AgendaStInput } from "../types";

const KEY = ["eaurel-agenda-st"];

export function useAgendaStList() {
  return useQuery({ queryKey: KEY, queryFn: listAgendaSt });
}

export function useSaveAgendaSt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: AgendaStInput }) =>
      id ? updateAgendaSt(id, input) : createAgendaSt(input),
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Disimpan sementara (mode contoh)" : "Surat Tugas berhasil disimpan");
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useDeleteAgendaSt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAgendaSt,
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Dihapus dari data contoh" : "Surat Tugas berhasil dihapus");
    },
    onError: (err) => toast.error(err.message),
  });
}
