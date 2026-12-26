"use client";

import { useState } from "react";
import { CircleCheck, Landmark, Pencil, Plus, Trash2, TriangleAlert, Wallet } from "lucide-react";
import { BButton, ConfirmDeleteModal, StatusBadge } from "@/components/items/UIPrimitives";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { CariInput } from "@/components/items/CariInput";
import { inputCls } from "@/components/items/FormField";
import { useAuthStore } from "@/store/useAuthStore";
import { formatNumber, formatRupiah, formatShortRupiah } from "@/utilities/format";
import { Metric } from "@/components/items/Metric";
import { PilihTahun, TAHUN_INI } from "../_tahunan/tahunan";
import { DesaFormModal, TONE_RISIKO } from "./components/DesaFormModal";
import { useDesaList, useHapusDesa, useSimpanDesa } from "./services/desaService";
import { alasanRisiko, KECAMATAN, type DesaItem } from "./types";

const RISIKO = ["Tinggi", "Sedang", "Rendah"] as const;

export default function SimpelDesaPage() {
  const [tahun, setTahun] = useState(TAHUN_INI);
  const [cari, setCari] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const [risiko, setRisiko] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [dipilih, setDipilih] = useState<DesaItem | null>(null);
  const [dihapus, setDihapus] = useState<DesaItem | null>(null);

  const { data, isPending, error, refetch } = useDesaList(tahun);
  const simpan = useSimpanDesa();
  const hapus = useHapusDesa();
  const bolehHapus = useAuthStore(
    (s) => s.user?.role === "SUPER_ADMIN" || s.user?.role === "ADMIN_IRBAN",
  );

  const semua = data?.data ?? [];
  const tampil = semua.filter(
    (d) =>
      d.desa.toLowerCase().includes(cari.trim().toLowerCase()) &&
      (!kecamatan || d.kecamatan === kecamatan) &&
      (!risiko || d.risiko === risiko),
  );
  const pagu = semua.reduce((n, d) => n + d.pagu_dana_desa + d.pagu_add, 0);
  const tinggi = semua.filter((d) => d.risiko === "Tinggi");
  const belumJadwal = tinggi.filter((d) => d.status_pengawasan === "Belum Dijadwalkan").length;
  const selesai = semua.filter((d) => d.status_pengawasan === "Selesai").length;

  const bukaForm = (item: DesaItem | null) => {
    setDipilih(item);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ea-eyebrow">
            Pemeriksaan &amp; AI
          </p>
          <h1 className="mt-1 ea-judul">SIMPEL DESA</h1>
          <p className="mt-1 text-xs text-muted">
            Pemetaan risiko dan prioritas pengawasan Dana Desa &amp; ADD di 25 kecamatan.
          </p>
        </div>
        <div className="flex gap-2">
          <PilihTahun value={tahun} onChange={setTahun} />
          <BButton onClick={() => bukaForm(null)}>
            <Plus size={15} /> Tambah Desa
          </BButton>
        </div>
      </div>

      <MockNotice show={data?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Desa terdata" icon={Landmark} value={formatNumber(semua.length)} />
        <Metric label="Total pagu" icon={Wallet} nada="kuning" value={formatShortRupiah(pagu)} sub="Dana Desa dan ADD" />
        <Metric
          label="Risiko tinggi"
          icon={TriangleAlert}
          nada="merah"
          value={formatNumber(tinggi.length)}
          sub={`${formatNumber(belumJadwal)} belum dijadwalkan`}
        />
        <Metric label="Selesai diawasi" icon={CircleCheck} nada="hijau" value={formatNumber(selesai)} />
      </div>

      <div className="ea-card p-4">
        <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_200px_160px]">
          <CariInput
            aria-label="Cari desa"
            placeholder="Cari nama desa..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />
          <select
            aria-label="Saring kecamatan"
            className={inputCls}
            value={kecamatan}
            onChange={(e) => setKecamatan(e.target.value)}
          >
            <option value="">Semua kecamatan</option>
            {KECAMATAN.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <select
            aria-label="Saring risiko"
            className={inputCls}
            value={risiko}
            onChange={(e) => setRisiko(e.target.value)}
          >
            <option value="">Semua risiko</option>
            {RISIKO.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="ea-tabel-penuh">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th>Desa</th>
                <th>Risiko</th>
                <th className="text-right">Pagu</th>
                <th className="text-right">Realisasi</th>
                <th>Wilayah</th>
                <th>Pengawasan</th>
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
                      ? `Belum ada desa yang dicatat untuk tahun ${tahun}.`
                      : "Tidak ada desa yang cocok dengan pencarian."
                  }
                />
              )}
              {tampil.map((d) => (
                <tr key={d.id}>
                  <td>
                    <p className="font-bold text-ink">{d.desa}</p>
                    <p className="mt-0.5 text-[11px] text-muted">Kec. {d.kecamatan}</p>
                  </td>
                  <td className="max-w-64">
                    <StatusBadge label={d.risiko} tone={TONE_RISIKO[d.risiko]} />
                    {d.skor_risiko > 0 && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                        {alasanRisiko(d).join(", ")}
                      </p>
                    )}
                  </td>
                  <td className="text-right font-mono">
                    {formatRupiah(d.pagu_dana_desa + d.pagu_add)}
                  </td>
                  <td className="text-right font-mono">{formatRupiah(d.realisasi)}</td>
                  <td className="text-muted">
                    {d.irban_id ? d.irban_id.replace("irban-", "Irban ") : "Belum ditentukan"}
                  </td>
                  <td className="text-muted">{d.status_pengawasan}</td>
                  <td className="whitespace-nowrap text-right">
                    <BButton
                      variant="secondary"
                      size="sm"
                      aria-label={`Ubah ${d.desa}`}
                      onClick={() => bukaForm(d)}
                    >
                      <Pencil size={13} /> Ubah
                    </BButton>
                    {bolehHapus && (
                      <BButton
                        variant="hapus"
                        size="sm"
                        aria-label={`Hapus ${d.desa}`}
                        onClick={() => setDihapus(d)}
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
        <p className="mt-3 border-t border-line pt-3 text-[11px] text-muted">
          Risiko dihitung dari jumlah tanda yang terpenuhi: 0–1 rendah, 2–3 sedang, 4 atau lebih
          tinggi.
        </p>
      </div>

      <DesaFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initial={dipilih}
        tahun={tahun}
        loading={simpan.isPending}
        onSubmit={(input) =>
          simpan.mutate({ id: dipilih?.id, input }, { onSuccess: () => setFormOpen(false) })
        }
      />
      <ConfirmDeleteModal
        open={Boolean(dihapus)}
        onClose={() => setDihapus(null)}
        itemName={dihapus?.desa ?? ""}
        loading={hapus.isPending}
        onConfirm={() =>
          dihapus && hapus.mutate(dihapus.id, { onSuccess: () => setDihapus(null) })
        }
      />
    </div>
  );
}
