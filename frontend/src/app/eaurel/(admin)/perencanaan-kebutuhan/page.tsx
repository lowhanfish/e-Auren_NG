"use client";

import { useState } from "react";
import { CircleCheck, Banknote, Hourglass, Pencil, Plus, Trash2, Wallet } from "lucide-react";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { inputCls } from "@/components/items/FormField";
import { BButton, ConfirmDeleteModal, StatusBadge } from "@/components/items/UIPrimitives";
import { namaIrban } from "@/constants/aplikasi";
import { useAuthStore } from "@/store/useAuthStore";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { Metric } from "@/components/items/Metric";
import { PilihTahun, TAHUN_INI } from "../_tahunan/tahunan";
import { usePkptRujukan } from "../pkpt/hooks/usePkpt";
import { KebutuhanFormModal } from "./components/KebutuhanFormModal";
import { useHapusKebutuhan, useKebutuhanList, useSimpanKebutuhan } from "./kebutuhanService";
import { KATEGORI, STATUS_KEBUTUHAN, type KebutuhanItem } from "./types";

const TONE_STATUS = {
  Diusulkan: "neutral",
  Disetujui: "success",
  Ditolak: "danger",
  Terpenuhi: "success",
} as const;

const jumlahkan = (daftar: KebutuhanItem[]) => daftar.reduce((n, k) => n + k.total, 0);

export default function PerencanaanKebutuhanPage() {
  const [tahun, setTahun] = useState(TAHUN_INI);
  const [kategori, setKategori] = useState("");
  const [status, setStatus] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [dipilih, setDipilih] = useState<KebutuhanItem | null>(null);
  const [dihapus, setDihapus] = useState<KebutuhanItem | null>(null);

  const { data, isPending, error, refetch } = useKebutuhanList(tahun);
  const pkpt = usePkptRujukan(tahun).data?.data ?? [];
  const simpan = useSimpanKebutuhan();
  const hapus = useHapusKebutuhan();
  const peran = useAuthStore((s) => s.user?.role);
  const utama = peran === "SUPER_ADMIN";
  const pengusul = utama || peran === "ADMIN_IRBAN";

  const semua = data?.data ?? [];
  const tampil = semua.filter(
    (k) => (!kategori || k.kategori === kategori) && (!status || k.status === status),
  );
  const menunggu = semua.filter((k) => k.status === "Diusulkan");
  const disetujui = semua.filter((k) => k.status === "Disetujui" || k.status === "Terpenuhi");
  const terpenuhi = semua.filter((k) => k.status === "Terpenuhi").length;

  const bukaForm = (item: KebutuhanItem | null) => {
    setDipilih(item);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ea-eyebrow">
            Rencana &amp; Laporan
          </p>
          <h1 className="mt-1 ea-judul">Perencanaan Kebutuhan</h1>
          <p className="mt-1 max-w-2xl text-xs text-muted">
            Usulan personel, pelatihan, perjalanan, dan sarana untuk menjalankan PKPT. Admin Irban
            mengusulkan, administrator utama memutuskan.
          </p>
        </div>
        <div className="flex gap-2">
          <PilihTahun value={tahun} onChange={setTahun} />
          {pengusul && (
            <BButton onClick={() => bukaForm(null)}>
              <Plus size={15} /> Tambah Usulan
            </BButton>
          )}
        </div>
      </div>

      <MockNotice show={data?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          label="Menunggu keputusan"
          icon={Hourglass}
          nada="kuning"
          value={formatNumber(menunggu.length)}
          sub={formatShortRupiah(jumlahkan(menunggu))}
        />
        <Metric
          label="Disetujui"
          icon={CircleCheck}
          nada="hijau"
          value={formatNumber(disetujui.length)}
          sub={`${formatNumber(terpenuhi)} sudah terpenuhi`}
        />
        <Metric label="Biaya disetujui" icon={Banknote} value={formatShortRupiah(jumlahkan(disetujui))} />
        <Metric
          label="Anggaran PKPT"
          icon={Wallet}
          nada="merah"
          value={formatShortRupiah(pkpt.reduce((n, p) => n + p.anggaran, 0))}
          sub={`${formatNumber(pkpt.reduce((n, p) => n + p.hariOrang, 0))} hari-orang`}
        />
      </div>

      <div className="ea-card p-4">
        <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:max-w-lg">
          <select
            aria-label="Saring kategori"
            className={inputCls}
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
          >
            <option value="">Semua kategori</option>
            {KATEGORI.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <select
            aria-label="Saring status"
            className={inputCls}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Semua status</option>
            {STATUS_KEBUTUHAN.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="ea-tabel-penuh">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th>Kebutuhan</th>
                <th className="text-right">Jumlah</th>
                <th className="text-right">Perkiraan Biaya</th>
                <th>Prioritas</th>
                <th>Wilayah</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tampil.length === 0 && !error && (
                <TableStateRow
                  colSpan={7}
                  loading={isPending}
                  text={
                    semua.length === 0
                      ? `Belum ada usulan kebutuhan untuk tahun ${tahun}.`
                      : "Tidak ada usulan yang cocok dengan saringan."
                  }
                />
              )}
              {tampil.map((k) => (
                <tr key={k.id}>
                  <td className="max-w-80">
                    <p className="font-bold text-ink">{k.uraian}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {[k.kategori, pkpt.find((p) => p.id === k.pkpt_id)?.kegiatan]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </td>
                  <td className="whitespace-nowrap text-right">
                    {formatNumber(k.jumlah)} {k.satuan}
                  </td>
                  <td className="text-right font-mono">{formatRupiah(k.total)}</td>
                  <td className="text-muted">{k.prioritas}</td>
                  <td className="text-muted">
                    {namaIrban(k.irban_id) || "Seluruh Inspektorat"}
                  </td>
                  <td>
                    <StatusBadge label={k.status} tone={TONE_STATUS[k.status]} />
                  </td>
                  <td className="whitespace-nowrap text-right">
                    {(utama || (pengusul && k.status === "Diusulkan")) && (
                      <>
                        <BButton
                          variant="secondary"
                          size="sm"
                          aria-label={`Ubah ${k.uraian}`}
                          onClick={() => bukaForm(k)}
                        >
                          <Pencil size={13} /> Ubah
                        </BButton>
                        <BButton
                          variant="hapus"
                          size="sm"
                          aria-label={`Hapus ${k.uraian}`}
                          onClick={() => setDihapus(k)}
                        >
                          <Trash2 size={13} /> Hapus
                        </BButton>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <KebutuhanFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initial={dipilih}
        tahun={tahun}
        bolehMemutuskan={utama}
        loading={simpan.isPending}
        onSubmit={(input) =>
          simpan.mutate({ id: dipilih?.id, input }, { onSuccess: () => setFormOpen(false) })
        }
      />
      <ConfirmDeleteModal
        open={Boolean(dihapus)}
        onClose={() => setDihapus(null)}
        itemName={dihapus?.uraian ?? ""}
        loading={hapus.isPending}
        onConfirm={() =>
          dihapus && hapus.mutate(dihapus.id, { onSuccess: () => setDihapus(null) })
        }
      />
    </div>
  );
}
