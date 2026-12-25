"use client";

import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { BButton, ConfirmDeleteModal, StatusBadge } from "@/components/items/UIPrimitives";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { useAuthStore } from "@/store/useAuthStore";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { useCreatePkpt, useDeletePkpt, usePkptList, useUpdatePkpt } from "./hooks/usePkpt";
import { DeretAngka } from "../_ringkasan/components";
import { PkptFormModal } from "./components/PkptFormModal";
import type { PkptItem } from "./types";

export default function PkptPage() {
  const { data: result, isPending, error, refetch } = usePkptList();
  const items = result?.data ?? [];
  const role = useAuthStore((s) => s.user?.role);
  const canManage = role === "SUPER_ADMIN" || role === "ADMIN_IRBAN";
  const createMut = useCreatePkpt();
  const updateMut = useUpdatePkpt();
  const deleteMut = useDeletePkpt();

  const [search, setSearch] = useState("");
  const [jenis, setJenis] = useState("Semua");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PkptItem | null>(null);
  const [deleting, setDeleting] = useState<PkptItem | null>(null);

  const filtered = items.filter((item) => {
    const matchJenis = jenis === "Semua" || item.jenis === jenis;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.kegiatan.toLowerCase().includes(q) ||
      item.objek.toLowerCase().includes(q) ||
      item.pelaksana.toLowerCase().includes(q);
    return matchJenis && matchSearch;
  });

  const totalAnggaran = items.reduce((s, i) => s + i.anggaran, 0);
  const totalHok = items.reduce((s, i) => s + i.hariOrang, 0);
  const avgReal =
    items.length > 0 ? Math.round(items.reduce((s, i) => s + i.realisasi, 0) / items.length) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            PKPT berbasis risiko
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Rencana pengawasan setahun: objek, jadwal, hari-orang, anggaran, dan tingkat risikonya.
          </p>
        </div>
{canManage && (        <BButton
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus size={15} /> Tambah Kegiatan
        </BButton>)}
      </div>

      <MockNotice show={result?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      {result && (
        <DeretAngka
          items={[
            { label: "Kegiatan", nilai: formatNumber(items.length) },
            { label: "Anggaran (DPA)", nilai: formatShortRupiah(totalAnggaran) },
            { label: "Hari-orang", nilai: formatNumber(totalHok) },
            { label: "Rata-rata realisasi", nilai: `${avgReal}%` },
          ]}
        />
      )}

      <div className="ea-card p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search size={14} className="pointer-events-none absolute left-3 top-3 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari kegiatan"
              placeholder="Cari kegiatan, objek, Irban..."
              className="h-9.5 w-full rounded-xl border border-line bg-canvas pl-8 pr-3 text-xs text-ink outline-none focus:border-brand"
            />
          </div>
          <select
            aria-label="Saring jenis pengawasan"
            value={jenis}
            onChange={(e) => setJenis(e.target.value)}
            className="h-9.5 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold text-ink outline-none focus:border-brand"
          >
            <option value="Semua">Semua Jenis</option>
            <option value="Audit Kinerja">Audit Kinerja</option>
            <option value="Audit Ketaatan">Audit Ketaatan</option>
            <option value="Reviu">Reviu</option>
            <option value="Probity Audit">Probity Audit</option>
            <option value="Audit Investigasi">Audit Investigasi</option>
            <option value="Monitoring">Monitoring</option>
            <option value="Asistensi">Asistensi</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line text-xs font-semibold text-muted">
                <th className="px-3 py-3">Kegiatan</th>
                <th className="px-3 py-3">Jenis</th>
                <th className="px-3 py-3">Objek</th>
                <th className="px-3 py-3">Jadwal</th>
                <th className="px-3 py-3 text-right">Hari-orang</th>
                <th className="px-3 py-3 text-right">Anggaran</th>
                <th className="px-3 py-3">Risiko</th>
                <th className="px-3 py-3">Status</th>
                {canManage && <th className="px-3 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 && !error && (
                <TableStateRow
                  colSpan={9}
                  loading={isPending}
                  text={items.length === 0 ? "Belum ada kegiatan PKPT." : "Tidak ada yang cocok."}
                />
              )}
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-brand-soft/40 transition-colors">
                  <td className="px-3 py-3.5 font-bold text-ink">{item.kegiatan}</td>
                  <td className="px-3 py-3.5 text-muted">{item.jenis}</td>
                  <td className="px-3 py-3.5 text-muted">{item.objek}</td>
                  <td className="px-3 py-3.5 text-muted">{item.jadwal}</td>
                  <td className="px-3 py-3.5 text-right tabular-nums">{item.hariOrang}</td>
                  <td className="px-3 py-3.5 text-right tabular-nums">{formatRupiah(item.anggaran)}</td>
                  <td className="px-3 py-3.5">
                    <StatusBadge
                      label={item.risiko}
                      tone={
                        item.risiko === "Tinggi"
                          ? "danger"
                          : item.risiko === "Sedang"
                            ? "warning"
                            : "success"
                      }
                    />
                  </td>
                  <td className="px-3 py-3.5">
                    <StatusBadge
                      label={`${item.status} · ${item.realisasi}%`}
                      tone={
                        item.status === "Selesai"
                          ? "success"
                          : item.status === "Terlambat"
                            ? "danger"
                            : item.status === "Berjalan"
                              ? "info"
                              : "neutral"
                      }
                    />
                  </td>
                  {canManage && (<td className="px-3 py-3.5 text-right">
                    <div className="inline-flex gap-1">
                      <BButton
                        variant="ghost"
                        size="sm"
                        aria-label={`Ubah ${item.kegiatan}`}
                        onClick={() => {
                          setEditing(item);
                          setModalOpen(true);
                        }}
                      >
                        <Pencil size={13} />
                      </BButton>
                      <BButton
                        variant="ghost"
                        size="sm"
                        aria-label={`Hapus ${item.kegiatan}`}
                        className="hover:text-rose-500"
                        onClick={() => setDeleting(item)}
                      >
                        <Trash2 size={13} />
                      </BButton>
                    </div>
                  </td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PkptFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        initial={editing}
        loading={createMut.isPending || updateMut.isPending}
        onSubmit={(form) => {
          if (editing) {
            updateMut.mutate(
              { id: editing.id, input: form },
              {
                onSuccess: () => {
                  setModalOpen(false);
                  setEditing(null);
                },
              },
            );
          } else {
            createMut.mutate(form, { onSuccess: () => setModalOpen(false) });
          }
        }}
      />

      <ConfirmDeleteModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        itemName={deleting?.kegiatan ?? ""}
        loading={deleteMut.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deleteMut.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </div>
  );
}
