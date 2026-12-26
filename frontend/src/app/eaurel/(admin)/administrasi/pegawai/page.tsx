"use client";

import { KeyRound, UserCheck, UserCog, Users } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { CariInput } from "@/components/items/CariInput";
import { inputCls } from "@/components/items/FormField";
import { StatusBadge } from "@/components/items/UIPrimitives";
import { IRBAN, namaIrban } from "@/constants/aplikasi";
import { fetchWithFallback } from "@/lib/api_fallback";
import { formatNumber } from "@/utilities/format";
import { Metric } from "@/components/items/Metric";
import { PERAN_PENGGUNA } from "../usePengguna";

interface Pegawai {
  nip: string;
  nama: string;
  jabatan: string | null;
  kelompok: string;
  irban_id: string | null;
  pangkat: string | null;
  status_lengkap: boolean;
  peran: string | null;
}

const KELOMPOK = ["Auditor", "PPUPD", "Struktural", "Pendukung"];

const CONTOH: Pegawai[] = [
  {
    nip: "000000000000000000",
    nama: "Pegawai Contoh",
    jabatan: "AUDITOR MUDA / IRBAN I",
    kelompok: "Auditor",
    irban_id: "irban-1",
    pangkat: "Penata (III/c)",
    status_lengkap: true,
    peran: null,
  },
];

export default function PegawaiPage() {
  const [cari, setCari] = useState("");
  const [kelompok, setKelompok] = useState("");
  const [irban, setIrban] = useState("");
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["administrasi-pegawai"],
    queryFn: () =>
      fetchWithFallback<Pegawai[]>("/administrasi/pegawai", undefined, () => CONTOH),
  });

  const semua = data?.data ?? [];
  const kunci = cari.trim().toLowerCase();
  const tampil = semua.filter(
    (p) =>
      (!kunci || `${p.nama} ${p.nip} ${p.jabatan ?? ""}`.toLowerCase().includes(kunci)) &&
      (!kelompok || p.kelompok === kelompok) &&
      (!irban || p.irban_id === irban),
  );
  const hitung = (k: string) => formatNumber(semua.filter((p) => p.kelompok === k).length);
  const belumLengkap = semua.filter((p) => !p.status_lengkap).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="ea-eyebrow">
          Administrasi
        </p>
        <h1 className="mt-1 ea-judul">Pegawai Inspektorat</h1>
        <p className="mt-1 max-w-2xl text-xs text-muted">
          Diambil langsung dari SIMPEG. Perubahan nama, jabatan, atau pangkat dilakukan di SIMPEG.
        </p>
      </div>

      <MockNotice show={data?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Pegawai" icon={Users} value={formatNumber(semua.length)} />
        <Metric label="Auditor" icon={UserCheck} nada="hijau" value={hitung("Auditor")} />
        <Metric label="PPUPD" icon={UserCog} nada="kuning" value={hitung("PPUPD")} />
        <Metric
          label="Punya akses e-Aurel"
          icon={KeyRound}
          nada="merah"
          value={formatNumber(semua.filter((p) => p.peran).length)}
        />
      </div>

      <div className="ea-card p-4">
        <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_180px_160px]">
          <CariInput
            aria-label="Cari pegawai"
            placeholder="Cari nama, NIP, atau jabatan..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />
          <select
            aria-label="Saring kelompok"
            className={inputCls}
            value={kelompok}
            onChange={(e) => setKelompok(e.target.value)}
          >
            <option value="">Semua kelompok</option>
            {KELOMPOK.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <select
            aria-label="Saring wilayah"
            className={inputCls}
            value={irban}
            onChange={(e) => setIrban(e.target.value)}
          >
            <option value="">Semua wilayah</option>
            {IRBAN.map((i) => (
              <option key={i.id} value={i.id}>
                {i.nama}
              </option>
            ))}
          </select>
        </div>
        <div className="ea-tabel-penuh">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th>Pegawai</th>
                <th>Jabatan</th>
                <th>Pangkat</th>
                <th>Wilayah</th>
                <th>Akses e-Aurel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tampil.length === 0 && !error && (
                <TableStateRow
                  colSpan={5}
                  loading={isPending}
                  text="Tidak ada pegawai yang cocok dengan pencarian."
                />
              )}
              {tampil.map((p) => (
                <tr key={p.nip}>
                  <td>
                    <p className="font-bold text-ink">{p.nama}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted">{p.nip}</p>
                  </td>
                  <td className="max-w-72">{p.jabatan ?? "Belum diisi"}</td>
                  <td className="text-muted">{p.pangkat ?? "Belum diisi"}</td>
                  <td className="text-muted">{namaIrban(p.irban_id) || "–"}</td>
                  <td>
                    {p.peran ? (
                      <StatusBadge
                        label={PERAN_PENGGUNA.find((r) => r.id === p.peran)?.nama ?? p.peran}
                        tone="success"
                      />
                    ) : (
                      <span className="text-muted">Tidak ada</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {belumLengkap > 0 && (
          <p className="mt-3 border-t border-line pt-3 text-[11px] text-muted">
            {formatNumber(belumLengkap)} pegawai belum punya status kepegawaian di SIMPEG, jadi
            daftar ini bisa memuat pegawai yang sudah pensiun atau pindah.
          </p>
        )}
      </div>
    </div>
  );
}
