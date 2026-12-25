"use client";

import { useState } from "react";
import { ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import { BButton, ConfirmDeleteModal, StatusBadge } from "@/components/items/UIPrimitives";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { useAuthStore } from "@/store/useAuthStore";
import { JdihFormModal } from "./components/JdihFormModal";
import { useCreateJdih, useDeleteJdih, useJdihList } from "./hooks/useJdih";
import type { JdihItem } from "./types";

export default function JdihPage() {
  const { data, isPending, error, refetch } = useJdihList();
  const createMut = useCreateJdih();
  const deleteMut = useDeleteJdih();
  const role = useAuthStore((s) => s.user?.role);
  const canManage = role === "SUPER_ADMIN" || role === "ADMIN_IRBAN";

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<JdihItem | null>(null);

  const q = search.trim().toLowerCase();
  const items = (data?.data ?? []).filter((r) =>
    `${r.nomor_peraturan} ${r.judul} ${r.jenis} ${r.tahun}`.toLowerCase().includes(q),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
            Referensi &amp; Basis RAG
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">JDIH Pengawasan</h1>
          <p className="mt-1 text-xs text-muted">
            Kumpulan regulasi pengawasan yang disiapkan sebagai knowledge base RAG untuk Gemini
            Audit AI (Tahap 2).
          </p>
        </div>
        {canManage && (
          <BButton onClick={() => setModalOpen(true)}>
            <Plus size={15} /> Tambah Regulasi
          </BButton>
        )}
      </div>

      <MockNotice show={data?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="relative w-full max-w-sm">
        <Search size={14} className="pointer-events-none absolute left-3 top-3 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Cari regulasi"
          placeholder="Cari nomor, judul, jenis, atau tahun..."
          className="h-9.5 w-full rounded-xl border border-line bg-surface pl-8 pr-3 text-xs text-ink outline-none focus:border-brand"
        />
      </div>

      <div className="grid gap-3">
        {items.length === 0 && !error && (
          <p className="ea-card p-8 text-center text-xs text-muted">
            {isPending ? "Memuat data..." : "Tidak ada regulasi yang cocok."}
          </p>
        )}
        {items.map((r) => (
          <div
            key={r.id}
            className="ea-card flex flex-wrap items-center justify-between gap-3 p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs font-bold text-brand">{r.nomor_peraturan}</p>
              <p className="mt-0.5 text-sm font-bold text-ink">{r.judul}</p>
              {r.ringkasan && <p className="mt-1 text-xs text-muted">{r.ringkasan}</p>}
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge label={r.jenis} />
              {r.status_berlaku !== "Berlaku" && (
                <StatusBadge label={r.status_berlaku} tone="warning" />
              )}
              {/* Hanya http(s): file_url bebas diisi, jadi skema lain tidak dijadikan tautan */}
              {r.file_url && /^https?:\/\//i.test(r.file_url) && (
                <a
                  href={r.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Buka dokumen ${r.nomor_peraturan}`}
                  className="p-2 text-muted hover:text-brand"
                >
                  <ExternalLink size={14} />
                </a>
              )}
              {canManage && (
                <BButton
                  variant="ghost"
                  size="sm"
                  aria-label={`Hapus ${r.nomor_peraturan}`}
                  className="hover:text-rose-500"
                  onClick={() => setDeleting(r)}
                >
                  <Trash2 size={13} />
                </BButton>
              )}
            </div>
          </div>
        ))}
      </div>

      <JdihFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        loading={createMut.isPending}
        onSubmit={(input) => createMut.mutate(input, { onSuccess: () => setModalOpen(false) })}
      />
      <ConfirmDeleteModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        itemName={deleting?.nomor_peraturan ?? ""}
        loading={deleteMut.isPending}
        onConfirm={() => {
          if (deleting) deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
