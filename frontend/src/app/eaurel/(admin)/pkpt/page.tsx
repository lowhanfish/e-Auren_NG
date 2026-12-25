"use client";

import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { BButton, ConfirmDeleteModal, StatusBadge } from "@/components/items/UIPrimitives";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { useAuthStore } from "@/store/useAuthStore";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { useCreatePkpt, useDeletePkpt, usePkptList, useUpdatePkpt } from "./hooks/usePkpt";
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
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
            Rencana &amp; Laporan
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">
            PKPT Berbasis Risiko 2026
          </h1>
          <p className="mt-1 text-xs text-muted">
            Sumber awal: Lampiran II Keputusan Bupati Konawe Selatan No. 700.1/549/2026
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

      {/* Summary Bar */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ea-card p-4">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">Kegiatan</p>
          <p className="mt-1 text-2xl font-black text-ink">{items.length}</p>
        </div>
        <div className="ea-card p-4">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
            Total Anggaran (DPA)
          </p>
          <p className="mt-1 text-2xl font-black text-brand">{formatShortRupiah(totalAnggaran)}</p>
        </div>
        <div className="ea-card p-4">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
            Hari-Orang (HOK)
          </p>
          <p className="mt-1 text-2xl font-black text-ink">{formatNumber(totalHok)}</p>
        </div>
        <div className="ea-card p-4">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
            Rata-rata Realisasi
          </p>
          <p className="mt-1 text-2xl font-black text-ink">{avgReal}%</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="ea-card p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search size={14} className="pointer-events-none absolute left-3 top-3 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kegiatan, objek, Irban..."
              className="h-9.5 w-full rounded-xl border border-line bg-canvas pl-8 pr-3 text-xs text-ink outline-none focus:border-brand"
            />
          </div>
          <select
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
              <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
                <th className="px-3 py-3">Kegiatan</th>
                <th className="px-3 py-3">Jenis</th>
                <th className="px-3 py-3">Objek</th>
                <th className="px-3 py-3">Jadwal</th>
                <th className="px-3 py-3 text-right">HOK</th>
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
                  <td className="px-3 py-3.5 text-right font-mono">{item.hariOrang}</td>
                  <td className="px-3 py-3.5 text-right font-mono">{formatRupiah(item.anggaran)}</td>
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
