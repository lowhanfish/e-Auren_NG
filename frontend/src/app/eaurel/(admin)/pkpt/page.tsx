"use client";

import { useState } from "react";
import {
  CalendarClock,
  ClipboardList,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { BButton, ConfirmDeleteModal, StatusBadge } from "@/components/items/UIPrimitives";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { CariInput } from "@/components/items/CariInput";
import { inputCls } from "@/components/items/FormField";
import { Metric } from "@/components/items/Metric";
import { useAuthStore } from "@/store/useAuthStore";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { useCreatePkpt, useDeletePkpt, usePkptList, useUpdatePkpt } from "./hooks/usePkpt";
import { PkptFormModal } from "./components/PkptFormModal";
import { PilihTahun, TAHUN_INI } from "../_tahunan/tahunan";
import type { PkptItem } from "./types";

export default function PkptPage() {
  const [tahun, setTahun] = useState(TAHUN_INI);
  const { data: result, isPending, error, refetch } = usePkptList(tahun);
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
          <p className="ea-eyebrow">
            Rencana &amp; Laporan
          </p>
          <h1 className="mt-1 ea-judul">
            PKPT Berbasis Risiko {tahun}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {tahun === 2026
              ? "Sumber awal: Lampiran II Keputusan Bupati Konawe Selatan No. 700.1/549/2026"
              : "Rencana kegiatan pengawasan setahun beserta realisasinya."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PilihTahun value={tahun} onChange={setTahun} />
          {canManage && (
<BButton
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus size={15} /> Tambah Kegiatan
        </BButton>
          )}
        </div>
      </div>

      <MockNotice show={result?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Kegiatan" icon={ClipboardList} value={formatNumber(items.length)} />
        <Metric label="Total Anggaran (DPA)" icon={Wallet} nada="kuning" value={formatShortRupiah(totalAnggaran)} />
        <Metric label="Hari-Orang (HOK)" icon={CalendarClock} nada="merah" value={formatNumber(totalHok)} />
        <Metric label="Rata-rata Realisasi" icon={TrendingUp} nada="hijau" value={`${avgReal}%`} />
      </div>

      <div className="ea-card p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <CariInput
            className="sm:max-w-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Cari kegiatan"
            placeholder="Cari kegiatan, objek, Irban..."
          />
          <select
            aria-label="Saring jenis"
            value={jenis}
            onChange={(e) => setJenis(e.target.value)}
            className={`${inputCls} sm:!w-52`}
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

        <div className="ea-tabel-penuh">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th>Kegiatan</th>
                <th>Jenis</th>
                <th>Objek</th>
                <th>Jadwal</th>
                <th className="text-right">HOK</th>
                <th className="text-right">Anggaran</th>
                <th>Risiko</th>
                <th>Status</th>
                {canManage && <th className="text-right">Aksi</th>}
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
                <tr key={item.id}>
                  <td className="font-bold text-ink">{item.kegiatan}</td>
                  <td className="text-muted">{item.jenis}</td>
                  <td className="text-muted">{item.objek}</td>
                  <td className="text-muted">{item.jadwal}</td>
                  <td className="text-right font-mono">{item.hariOrang}</td>
                  <td className="text-right font-mono">{formatRupiah(item.anggaran)}</td>
                  <td>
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
                  <td>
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
                  {canManage && (<td className="text-right">
                    <div className="inline-flex gap-1.5">
                      <BButton
                        variant="secondary"
                        size="sm"
                        aria-label={`Ubah ${item.kegiatan}`}
                        onClick={() => {
                          setEditing(item);
                          setModalOpen(true);
                        }}
                      >
                        <Pencil size={13} /> Ubah
                      </BButton>
                      <BButton
                        variant="hapus"
                        size="sm"
                        aria-label={`Hapus ${item.kegiatan}`}
                        onClick={() => setDeleting(item)}
                      >
                        <Trash2 size={13} /> Hapus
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
        tahun={tahun}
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
