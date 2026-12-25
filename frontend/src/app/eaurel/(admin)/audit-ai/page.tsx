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
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
          Pemeriksaan &amp; Kecerdasan Buatan
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">
          Audit Awal Otomatis (Gemini AI)
        </h1>
        <p className="mt-1 text-xs text-muted">
          Pendekatan Hybrid: Rule Check deterministik (Python) + Direct Gemini Structured JSON
          (Tahap 2: RAG JDIH &amp; pola temuan SIPATUH).
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-ink">
        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />
        <p>
          <strong>Prinsip Pengawasan:</strong> Seluruh hasil analisis berstatus{" "}
          <span className="font-bold">DRAFT_AI (Decision Support)</span>. Penetapan temuan dan
          tindak lanjut final tetap 100% diverifikasi secara manual oleh auditor manusia.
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
