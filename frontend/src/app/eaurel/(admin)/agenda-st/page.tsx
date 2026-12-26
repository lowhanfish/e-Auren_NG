"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { BButton, ConfirmDeleteModal, StatusBadge } from "@/components/items/UIPrimitives";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { useAuthStore } from "@/store/useAuthStore";
import { formatTanggalID } from "@/utilities/format";
import { AgendaStFormModal } from "./components/AgendaStFormModal";
import { useAgendaStList, useDeleteAgendaSt, useSaveAgendaSt } from "./hooks/useAgendaSt";
import type { AgendaStItem } from "./types";

const TONE: Record<string, "success" | "info" | "danger"> = {
  Selesai: "success",
  Berjalan: "info",
  Dibatalkan: "danger",
};

export default function AgendaStPage() {
  const { data, isPending, error, refetch } = useAgendaStList();
  const saveMut = useSaveAgendaSt();
  const deleteMut = useDeleteAgendaSt();
  const role = useAuthStore((s) => s.user?.role);
  const canManage = role === "SUPER_ADMIN" || role === "ADMIN_IRBAN";

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AgendaStItem | null>(null);
  const [deleting, setDeleting] = useState<AgendaStItem | null>(null);

  const items = data?.data ?? [];
  const openForm = (item: AgendaStItem | null) => {
    setEditing(item);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ea-eyebrow">
            Rencana &amp; Laporan
          </p>
          <h1 className="mt-1 ea-judul">Agenda &amp; Surat Tugas</h1>
          <p className="mt-1 text-xs text-muted">
            Nomor ST, jadwal, objek, dan susunan tim ini menjadi referensi{" "}
            <strong>read-only</strong> saat pembuatan LHP di SIPATUH.
          </p>
        </div>
        {canManage && (
          <BButton onClick={() => openForm(null)}>
            <Plus size={15} /> Tambah Surat Tugas
          </BButton>
        )}
      </div>

      <MockNotice show={data?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="ea-card overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead>
            <tr>
              <th>Nomor ST</th>
              <th>Kegiatan</th>
              <th>Ketua Tim</th>
              <th>Periode</th>
              <th>Status</th>
              {canManage && <th className="text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.length === 0 && !error && (
              <TableStateRow colSpan={6} loading={isPending} text="Belum ada Surat Tugas." />
            )}
            {items.map((i) => (
              <tr key={i.id}>
                <td className="font-mono font-bold text-brand">{i.nomor_st}</td>
                <td>
                  <p className="font-bold text-ink">{i.judul_penugasan}</p>
                  <p className="mt-0.5 text-muted">{i.objek_pemeriksaan}</p>
                </td>
                <td className="text-muted">
                  {i.ketua_tim}
                  {i.susunan_tim.length > 0 && (
                    <span title={i.susunan_tim.join(", ")}> (+{i.susunan_tim.length} anggota)</span>
                  )}
                </td>
                <td className="text-muted">
                  {formatTanggalID(i.tanggal_mulai)} – {formatTanggalID(i.tanggal_selesai)}
                </td>
                <td>
                  <StatusBadge label={i.status} tone={TONE[i.status] ?? "neutral"} />
                </td>
                {canManage && (
                  <td className="text-right">
                    <div className="inline-flex gap-1.5">
                      <BButton
                        variant="secondary"
                        size="sm"
                        aria-label={`Ubah ${i.nomor_st}`}
                        onClick={() => openForm(i)}
                      >
                        <Pencil size={13} /> Ubah
                      </BButton>
                      <BButton
                        variant="hapus"
                        size="sm"
                        aria-label={`Hapus ${i.nomor_st}`}
                        onClick={() => setDeleting(i)}
                      >
                        <Trash2 size={13} /> Hapus
                      </BButton>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AgendaStFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initial={editing}
        loading={saveMut.isPending}
        onSubmit={(input) =>
          saveMut.mutate({ id: editing?.id, input }, { onSuccess: () => setModalOpen(false) })
        }
      />
      <ConfirmDeleteModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        itemName={deleting?.nomor_st ?? ""}
        loading={deleteMut.isPending}
        onConfirm={() => {
          if (deleting) deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
