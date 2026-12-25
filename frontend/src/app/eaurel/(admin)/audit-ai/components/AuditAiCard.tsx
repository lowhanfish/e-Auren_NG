"use client";

import { useState } from "react";
import { Check, CheckCircle2, MessageCircleQuestion, X } from "lucide-react";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";
import { FormField, textareaCls } from "@/components/items/FormField";
import { useReviewAuditAi } from "../hooks/useAuditAi";
import type { AuditAiItem, KeputusanReviu, StatusReviu } from "../types";

const STATUS: Record<
  StatusReviu,
  { label: string; tone: "info" | "success" | "danger" | "warning" }
> = {
  DRAFT_AI: { label: "DRAFT_AI", tone: "info" },
  DITERIMA_AUDITOR: { label: "Diterima auditor", tone: "success" },
  DITOLAK_AUDITOR: { label: "Ditolak auditor", tone: "danger" },
  PERLU_KLARIFIKASI: { label: "Perlu klarifikasi", tone: "warning" },
};

const RISIKO_TONE: Record<string, "danger" | "warning" | "success"> = {
  tinggi: "danger",
  sedang: "warning",
  rendah: "success",
};

export function AuditAiCard({ item, canReview }: { item: AuditAiItem; canReview: boolean }) {
  const reviewMut = useReviewAuditAi();
  const [catatan, setCatatan] = useState(item.catatan_reviewer ?? "");
  const status = STATUS[item.status_reviu] ?? { label: item.status_reviu, tone: "info" as const };

  const kirim = (status_reviu: KeputusanReviu) =>
    reviewMut.mutate({
      id: item.id,
      input: { status_reviu, catatan_reviewer: catatan.trim() || null },
    });

  return (
    <article className="ea-card space-y-3.5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-ink">{item.judul_dokumen}</h2>
          <p className="mt-0.5 text-[11px] text-muted">Sumber: {item.sumber_analisis}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge label={status.label} tone={status.tone} />
          <StatusBadge
            label={`Risiko ${item.indikasi_risiko}`}
            tone={RISIKO_TONE[item.indikasi_risiko] ?? "neutral"}
          />
        </div>
      </div>

      <p className="text-xs leading-relaxed text-ink">{item.ringkasan_dokumen}</p>

      {item.potensi_ketidaksesuaian.length > 0 ? (
        <ul className="space-y-2">
          {item.potensi_ketidaksesuaian.map((p, idx) => (
            <li key={idx} className="rounded-xl border border-line bg-canvas p-3 text-xs">
              <p className="font-extrabold uppercase tracking-wider text-brand">
                {p.kategori ?? "Catatan"}
              </p>
              <p className="mt-1 font-semibold leading-relaxed text-ink">{p.uraian}</p>
              {p.rujukan && <p className="mt-1 text-muted">Rujukan: {p.rujukan}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted">Tidak ada potensi ketidaksesuaian yang terdeteksi.</p>
      )}

      {item.saran_pengujian_lanjutan.length > 0 && (
        <ul className="space-y-1.5 text-xs text-ink">
          {item.saran_pengujian_lanjutan.map((s, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-500" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      )}

      {item.reviewed_by && (
        <p className="text-[11px] text-muted">
          Direviu oleh <strong>{item.reviewed_by}</strong>
          {!canReview && item.catatan_reviewer && `: ${item.catatan_reviewer}`}
        </p>
      )}

      {canReview && (
        <div className="space-y-2.5 border-t border-line pt-3.5">
          <FormField label="Catatan Reviu Auditor">
            <textarea
              rows={2}
              className={textareaCls}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </FormField>
          <div className="flex flex-wrap gap-2">
            <BButton
              size="sm"
              disabled={reviewMut.isPending}
              onClick={() => kirim("DITERIMA_AUDITOR")}
            >
              <Check size={13} /> Terima
            </BButton>
            <BButton
              size="sm"
              variant="danger"
              disabled={reviewMut.isPending}
              onClick={() => kirim("DITOLAK_AUDITOR")}
            >
              <X size={13} /> Tolak
            </BButton>
            <BButton
              size="sm"
              variant="secondary"
              disabled={reviewMut.isPending}
              onClick={() => kirim("PERLU_KLARIFIKASI")}
            >
              <MessageCircleQuestion size={13} /> Perlu Klarifikasi
            </BButton>
          </div>
        </div>
      )}
    </article>
  );
}
