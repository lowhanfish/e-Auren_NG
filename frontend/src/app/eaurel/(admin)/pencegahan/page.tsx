"use client";

import { useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { BButton, ConfirmDeleteModal, StatusBadge } from "@/components/items/UIPrimitives";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { useAuthStore } from "@/store/useAuthStore";
import { formatTanggalID } from "@/utilities/format";
import { PilihTahun, TAHUN_INI } from "../_tahunan/tahunan";
import { KegiatanFormModal } from "./components/KegiatanFormModal";
import {
  useHapusKegiatan,
  useKegiatanList,
  useSimpanKegiatan,
} from "./services/pencegahanService";
import { lewatTenggat, PROGRAM, type KegiatanItem } from "./types";

const TONE: Record<string, "success" | "info" | "danger"> = {
  Selesai: "success",
  Berjalan: "info",
  Terkendala: "danger",
};

export default function PencegahanPage() {
  const [tahun, setTahun] = useState(TAHUN_INI);
  const [program, setProgram] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [dipilih, setDipilih] = useState<KegiatanItem | null>(null);
  const [dihapus, setDihapus] = useState<KegiatanItem | null>(null);

  const { data, isPending, error, refetch } = useKegiatanList(tahun);
  const simpan = useSimpanKegiatan();
  const hapus = useHapusKegiatan();
  const bolehHapus = useAuthStore(
    (s) => s.user?.role === "SUPER_ADMIN" || s.user?.role === "ADMIN_IRBAN",
  );

  const semua = data?.data ?? [];
  const tampil = program ? semua.filter((k) => k.program === program) : semua;

  const bukaForm = (item: KegiatanItem | null) => {
    setDipilih(item);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ea-eyebrow">
            Pencegahan &amp; Integritas
          </p>
          <h1 className="mt-1 ea-judul">
            Instrumen Pencegahan Korupsi
          </h1>
          <p className="mt-1 text-xs text-muted">
            Kegiatan, capaian, dan nilai resmi delapan program pencegahan.
          </p>
        </div>
        <div className="flex gap-2">
          <PilihTahun value={tahun} onChange={setTahun} />
          <BButton onClick={() => bukaForm(null)}>
            <Plus size={15} /> Tambah Kegiatan
          </BButton>
        </div>
      </div>

      <MockNotice show={data?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROGRAM.map((p) => {
          const milik = semua.filter((k) => k.program === p.kode);
          const rata = milik.length
            ? Math.round(milik.reduce((n, k) => n + k.capaian, 0) / milik.length)
            : 0;
          // Daftar terurut dari yang terakhir diperbarui
          const hasil = milik.find((k) => k.hasil)?.hasil;
          const aktif = program === p.kode;
          return (
            <button
              key={p.kode}
              type="button"
              aria-pressed={aktif}
              onClick={() => setProgram(aktif ? "" : p.kode)}
              className={`ea-card ea-card-hover flex cursor-pointer flex-col p-5 text-left ${
                aktif ? "!border-brand" : ""
              }`}
            >
              <span className="flex w-full items-start justify-between gap-2">
                <span className="text-base font-bold text-ink">{p.kode}</span>
                {hasil && <StatusBadge label={hasil} />}
              </span>
              <span className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{p.desc}</span>
              <span className="mt-4 block h-1.5 w-full overflow-hidden rounded-full bg-line">
                <span
                  className="block h-full rounded-full bg-brand"
                  style={{ width: `${rata}%` }}
                />
              </span>
              <span className="mt-2 text-[11px] text-muted">
                {milik.length ? `${milik.length} kegiatan, capaian ${rata}%` : "Belum ada kegiatan"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="ea-card p-4">
        <div className="mb-2 flex items-center justify-between gap-3 px-3">
          <h2 className="text-sm font-bold text-ink">
            {program ? `Kegiatan ${program}` : "Semua kegiatan"}
          </h2>
          {program && (
            <BButton variant="ghost" size="sm" onClick={() => setProgram("")}>
              Tampilkan semua
            </BButton>
          )}
        </div>
        <div className="ea-tabel-penuh">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th>Kegiatan</th>
                <th>Penanggung jawab</th>
                <th>Tenggat</th>
                <th className="text-right">Capaian</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tampil.length === 0 && !error && (
                <TableStateRow
                  colSpan={6}
                  loading={isPending}
                  text={`Belum ada kegiatan ${program || "pencegahan"} untuk tahun ${tahun}.`}
                />
              )}
              {tampil.map((k) => (
                <tr key={k.id}>
                  <td>
                    <p className="font-bold text-ink">{k.kegiatan}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {[k.program, k.opd_nama].filter(Boolean).join(" · ")}
                    </p>
                    {k.tautan_bukti && (
                      <a
                        href={k.tautan_bukti}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                      >
                        Lihat bukti <ExternalLink size={11} />
                      </a>
                    )}
                  </td>
                  <td className="text-muted">{k.penanggung_jawab}</td>
                  <td className="text-muted">
                    {k.tenggat ? formatTanggalID(k.tenggat) : "Tidak ada"}
                    {lewatTenggat(k) && (
                      <p className="mt-0.5 font-bold text-rose-500">Lewat tenggat</p>
                    )}
                  </td>
                  <td className="text-right font-mono">{k.capaian}%</td>
                  <td>
                    <StatusBadge label={k.status} tone={TONE[k.status] ?? "neutral"} />
                  </td>
                  <td className="whitespace-nowrap text-right">
                    <BButton
                      variant="secondary"
                      size="sm"
                      aria-label={`Ubah ${k.kegiatan}`}
                      onClick={() => bukaForm(k)}
                    >
                      <Pencil size={13} /> Ubah
                    </BButton>
                    {bolehHapus && (
                      <BButton
                        variant="hapus"
                        size="sm"
                        aria-label={`Hapus ${k.kegiatan}`}
                        onClick={() => setDihapus(k)}
                      >
                        <Trash2 size={13} /> Hapus
                      </BButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <KegiatanFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initial={dipilih}
        tahun={tahun}
        program={program}
        loading={simpan.isPending}
        onSubmit={(input) =>
          simpan.mutate({ id: dipilih?.id, input }, { onSuccess: () => setFormOpen(false) })
        }
      />
      <ConfirmDeleteModal
        open={Boolean(dihapus)}
        onClose={() => setDihapus(null)}
        itemName={dihapus?.kegiatan ?? ""}
        loading={hapus.isPending}
        onConfirm={() =>
          dihapus && hapus.mutate(dihapus.id, { onSuccess: () => setDihapus(null) })
        }
      />
    </div>
  );
}
