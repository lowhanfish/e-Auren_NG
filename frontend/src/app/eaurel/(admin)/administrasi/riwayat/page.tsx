"use client";

import { useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { CariInput } from "@/components/items/CariInput";
import { inputCls } from "@/components/items/FormField";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";
import { fetchWithFallback } from "@/lib/api_fallback";
import { useAuthStore } from "@/store/useAuthStore";

interface Riwayat {
  id: string;
  waktu: string;
  username: string;
  nama: string | null;
  aksi: "Tambah" | "Ubah" | "Hapus";
  jenis: string;
  objek_nama: string;
  perubahan: Record<string, [unknown, unknown]>;
}

const PER_MUAT = 25;

const JENIS: Record<string, string> = {
  pkpt_kegiatan: "PKPT",
  agenda_surat_tugas: "Surat Tugas",
  kebutuhan_pengawasan: "Kebutuhan",
  pengawasan_spj: "SPJ",
  audit_ai_hasil: "AI Audit",
  desa_pengawasan: "SIMPEL DESA",
  pencegahan_kegiatan: "Pencegahan",
  jdih_dokumen: "JDIH",
  laporan_triwulan: "Laporan Berkala",
  user_access: "Pengguna",
};

const TONE = { Tambah: "success", Ubah: "neutral", Hapus: "danger" } as const;

const formatWaktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

const kolom = (nama: string) =>
  nama.replace(/_(id|json)$/, "").replaceAll("_", " ").replace("is active", "status aktif");

function nilai(isi: unknown): string {
  if (isi === null || isi === undefined || isi === "") return "kosong";
  if (typeof isi === "boolean") return isi ? "ya" : "tidak";
  if (typeof isi === "number") return isi.toLocaleString("id-ID");
  return String(isi);
}

export default function RiwayatPage() {
  const utama = useAuthStore((s) => s.user?.role) === "SUPER_ADMIN";
  const [ketikan, setKetikan] = useState("");
  const [cari, setCari] = useState("");
  const [jenis, setJenis] = useState("");

  useEffect(() => {
    const tunggu = setTimeout(() => setCari(ketikan.trim()), 300);
    return () => clearTimeout(tunggu);
  }, [ketikan]);

  const { data, isPending, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["administrasi-riwayat", cari, jenis],
      initialPageParam: 0,
      queryFn: ({ pageParam }) => {
        const params = new URLSearchParams({ skip: String(pageParam), limit: String(PER_MUAT) });
        if (cari) params.set("q", cari);
        if (jenis) params.set("jenis", jenis);
        return fetchWithFallback<Riwayat[]>(`/administrasi/riwayat?${params}`, undefined, () => []);
      },
      getNextPageParam: (akhir, halaman) =>
        akhir.data.length === PER_MUAT ? halaman.length * PER_MUAT : undefined,
    });
  const baris = data?.pages.flatMap((h) => h.data) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="ea-eyebrow">
          Administrasi
        </p>
        <h1 className="mt-1 ea-judul">Riwayat Perubahan</h1>
        <p className="mt-1 max-w-2xl text-xs text-muted">
          {utama
            ? "Siapa menambah, mengubah, atau menghapus data di e-Aurel. Tercatat otomatis dan tidak bisa diubah dari aplikasi."
            : "Perubahan hak akses pengguna e-Aurel. Tercatat otomatis dan tidak bisa diubah dari aplikasi."}
        </p>
      </div>

      <MockNotice show={data?.pages[0]?.isMock} />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="ea-card p-4">
        <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_200px]">
          <CariInput
            aria-label="Cari riwayat"
            placeholder="Cari nama pengguna atau data..."
            value={ketikan}
            onChange={(e) => setKetikan(e.target.value)}
          />
          {utama && (
            <select
              aria-label="Saring jenis data"
              className={inputCls}
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
            >
              <option value="">Semua jenis data</option>
              {Object.entries(JENIS).map(([id, nama]) => (
                <option key={id} value={id}>
                  {nama}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="ea-tabel-penuh">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Pengguna</th>
                <th>Tindakan</th>
                <th>Data</th>
                <th>Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {baris.length === 0 && !error && (
                <TableStateRow
                  colSpan={5}
                  loading={isPending}
                  text={
                    cari || jenis
                      ? "Tidak ada riwayat yang cocok dengan pencarian."
                      : "Belum ada perubahan yang tercatat."
                  }
                />
              )}
              {baris.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="whitespace-nowrap text-muted">
                    {formatWaktu.format(new Date(r.waktu))}
                  </td>
                  <td>
                    <p className="font-bold text-ink">{r.nama || r.username}</p>
                    {r.nama && <p className="mt-0.5 text-[11px] text-muted">{r.username}</p>}
                  </td>
                  <td>
                    <StatusBadge label={r.aksi} tone={TONE[r.aksi]} />
                  </td>
                  <td className="max-w-64">
                    <p className="text-ink">{r.objek_nama}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{JENIS[r.jenis] ?? r.jenis}</p>
                  </td>
                  <td className="max-w-80 text-muted">
                    <ul className="space-y-1">
                      {Object.entries(r.perubahan).map(([nama, [lama, baru]]) => (
                        <li key={nama} className="break-words">
                          <span className="first-letter:uppercase">{kolom(nama)}</span>: dari{" "}
                          {nilai(lama)} menjadi <span className="text-ink">{nilai(baru)}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasNextPage && (
          <div className="mt-3 border-t border-line pt-3 text-center">
            <BButton
              variant="secondary"
              size="sm"
              disabled={isFetchingNextPage}
              onClick={() => fetchNextPage()}
            >
              {isFetchingNextPage ? "Memuat..." : "Muat lebih banyak"}
            </BButton>
          </div>
        )}
      </div>
    </div>
  );
}
