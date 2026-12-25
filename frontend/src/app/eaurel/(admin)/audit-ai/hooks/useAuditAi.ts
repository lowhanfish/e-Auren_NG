"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { analyzeDokumen, listAuditAi, reviewAuditAi } from "../services/auditAiService";
import type { ReviewInput } from "../types";

const KEY = ["eaurel-audit-ai"];

export function useAuditAiList() {
  return useQuery({ queryKey: KEY, queryFn: listAuditAi });
}

export function useAnalyzeDokumen() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: analyzeDokumen,
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      if (isMock) toast.warning("Backend offline: hanya aturan dasar yang diperiksa");
      else toast.success("Analisis selesai dan berstatus DRAFT_AI, menunggu reviu auditor");
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useReviewAuditAi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReviewInput }) => reviewAuditAi(id, input),
    onSuccess: ({ isMock }) => {
      qc.invalidateQueries({ queryKey: KEY });
      toast.success(isMock ? "Reviu disimpan sementara (mode contoh)" : "Reviu auditor tersimpan");
    },
    onError: (err) => toast.error(err.message),
  });
}
