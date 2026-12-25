"use client";

import { AlertTriangle } from "lucide-react";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { useAuthStore } from "@/store/useAuthStore";
import { AnalyzeForm } from "./components/AnalyzeForm";
import { AuditAiCard } from "./components/AuditAiCard";
import { useAuditAiList } from "./hooks/useAuditAi";

export default function AuditAiPage() {
  const { data, isPending, error, refetch } = useAuditAiList();
  const role = useAuthStore((s) => s.user?.role);
  const canReview = role === "SUPER_ADMIN" || role === "ADMIN_IRBAN" || role === "AUDITOR";
  const items = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Audit awal
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Pemeriksaan awal dokumen dengan aturan baku dan bantuan Gemini, sebelum ditelaah auditor.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-ink">
        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />
        <p>
          <strong>Hasil di sini masih draf.</strong> Temuan dan tindak lanjut baru sah setelah ditelaah
          dan ditetapkan auditor.
        </p>
      </div>

      <MockNotice show={data?.isMock} />
      {canReview && <AnalyzeForm />}
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="grid gap-4">
        {items.length === 0 && !error && (
          <p className="ea-card p-8 text-center text-xs text-muted">
            {isPending ? "Memuat data..." : "Belum ada hasil analisis."}
          </p>
        )}
        {items.map((item) => (
          <AuditAiCard key={item.id} item={item} canReview={canReview} />
        ))}
      </div>
    </div>
  );
}
