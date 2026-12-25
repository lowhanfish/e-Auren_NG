"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Sparkles } from "lucide-react";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPeriodeBulan, formatRupiah } from "@/utilities/format";
import { useAuditAiList } from "../audit-ai/hooks/useAuditAi";
import { SpjFormModal } from "./components/SpjFormModal";
import { useSaveSpj, useSpjList } from "./hooks/useSpj";
import type { SpjItem } from "./types";

const TONE: Record<string, "success" | "info" | "danger"> = {
  Selesai: "success",
  Direviu: "info",
  "Perlu Perbaikan": "danger",
};

export default function PengawasanSpjPage() {
  const { data, isPending, error, refetch } = useSpjList();
  const { data: aiData } = useAuditAiList();
  const saveMut = useSaveSpj();
  const role = useAuthStore((s) => s.user?.role);
  const canManage = role === "SUPER_ADMIN" || role === "ADMIN_IRBAN" || role === "AUDITOR";

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SpjItem | null>(null);

  const items = data?.data ?? [];
  const openForm = (item: SpjItem | null) => {
    setEditing(item);
    setModalOpen(true);
  };
  // Riwayat AI terurut terbaru lebih dulu, jadi find() memberi hasil terakhir per SPJ
  const praAudit = (spjId: string) => {
    const hasil = aiData?.data.find((a) => a.spj_id === spjId);
    return hasil ? `${hasil.potensi_ketidaksesuaian.length} catatan` : "Belum dianalisis";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
            Pemeriksaan &amp; AI
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Pengawasan Bulanan (SPJ)</h1>
          <p className="mt-1 text-xs text-muted">
            Pemeriksaan kelengkapan dan kepatuhan SPJ bulanan OPD binaan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canManage && (
            <BButton variant="secondary" onClick={() => openForm(null)}>
              <Plus size={15} /> Tambah SPJ
            </BButton>
          )}
          <Link
            href="/eaurel/audit-ai"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-bold text-accent-ink"
          >
            <Sparkles size={14} /> Analisis dengan Gemini AI
          </Link>
        </div>
      </div>

      <MockNotice show={data?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">OPD</th>
              <th className="px-3 py-3">Periode</th>
              <th className="px-3 py-3 text-right">Pagu</th>
              <th className="px-3 py-3 text-right">Realisasi</th>
              <th className="px-3 py-3">Lampiran</th>
              <th className="px-3 py-3">Pra-Audit AI</th>
              <th className="px-3 py-3">Status</th>
              {canManage && <th className="px-3 py-3 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.length === 0 && !error && (
              <TableStateRow colSpan={8} loading={isPending} text="Belum ada dokumen SPJ." />
            )}
            {items.map((r) => (
              <tr key={r.id} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5">
                  <p className="font-bold text-ink">{r.opd_nama}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">{r.nomor_spj}</p>
                </td>
                <td className="px-3 py-3.5 text-muted">{formatPeriodeBulan(r.periode_bulan)}</td>
                <td className="px-3 py-3.5 text-right font-mono">{formatRupiah(r.nilai_pagu)}</td>
                <td
                  className={`px-3 py-3.5 text-right font-mono ${
                    r.nilai_realisasi > r.nilai_pagu ? "font-bold text-rose-500" : ""
                  }`}
                >
                  {formatRupiah(r.nilai_realisasi)}
                </td>
                <td className="px-3 py-3.5 text-muted">{r.kelengkapan_lampiran}</td>
                <td className="px-3 py-3.5 font-semibold text-brand">{praAudit(r.id)}</td>
                <td className="px-3 py-3.5">
                  <StatusBadge
                    label={r.status_verifikasi}
                    tone={TONE[r.status_verifikasi] ?? "neutral"}
                  />
                </td>
                {canManage && (
                  <td className="px-3 py-3.5 text-right">
                    <BButton
                      variant="ghost"
                      size="sm"
                      aria-label={`Reviu ${r.nomor_spj}`}
                      onClick={() => openForm(r)}
                    >
                      <Pencil size={13} />
                    </BButton>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SpjFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initial={editing}
        loading={saveMut.isPending}
        onSubmit={(input) =>
          saveMut.mutate({ id: editing?.id, input }, { onSuccess: () => setModalOpen(false) })
        }
      />
    </div>
  );
}
