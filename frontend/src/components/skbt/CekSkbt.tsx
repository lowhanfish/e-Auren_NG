"use client";

import { useState, type FormEvent } from "react";
import { BButton } from "@/components/items/UIPrimitives";
import { fetchPublic } from "@/lib/api";
import { formatTanggalID } from "@/utilities/format";

interface Surat {
  nomor_surat: string;
  tanggal_terbit: string;
  kode_verifikasi: string;
  penandatangan_nama: string;
  penandatangan_jabatan: string;
  pemohon: { nama: string; entitas: string };
}

type Hasil =
  | { jenis: "asli"; surat: Surat }
  | { jenis: "tidak_ada" }
  | { jenis: "gagal"; pesan: string };

const GAGAL = "Pemeriksaan belum bisa dilakukan. Ini bukan berarti suratnya palsu. Coba lagi nanti.";

export function CekSkbt() {
  const [kode, setKode] = useState("");
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [proses, setProses] = useState(false);

  const periksa = async (e: FormEvent) => {
    e.preventDefault();
    const bersih = kode.trim();
    if (!/^[A-Za-z0-9-]{4,64}$/.test(bersih)) {
      setHasil({ jenis: "gagal", pesan: "Kode hanya berisi huruf, angka, dan tanda hubung." });
      return;
    }
    setProses(true);
    try {
      const res = await fetchPublic<{ status: string; data: Surat | null }>(
        `/publik/skbt/verifikasi/${encodeURIComponent(bersih)}`,
      );
      if (res.success && res.data.data) setHasil({ jenis: "asli", surat: res.data.data });
      else if (res.success && res.data.status === "tidak_ditemukan") setHasil({ jenis: "tidak_ada" });
      else setHasil({ jenis: "gagal", pesan: GAGAL });
    } catch {
      setHasil({ jenis: "gagal", pesan: GAGAL });
    } finally {
      setProses(false);
    }
  };

  return (
    <div>
      <form onSubmit={periksa}>
        <label htmlFor="kode-skbt" className="text-sm font-medium text-ink">
          Kode verifikasi di bawah kode QR
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="kode-skbt"
            value={kode}
            onChange={(e) => {
              setKode(e.target.value);
              setHasil(null);
            }}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            required
            className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3 text-base text-ink sm:text-sm"
          />
          <BButton type="submit" disabled={proses} className="h-11 text-sm">
            {proses ? "Memeriksa…" : "Periksa"}
          </BButton>
        </div>
      </form>
      <div aria-live="polite">
        {hasil?.jenis === "asli" && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/12 px-4 py-3 text-sm text-ink">
            <p className="font-semibold">Surat ini terdaftar.</p>
            <p className="mt-1">
              Nomor {hasil.surat.nomor_surat}, atas nama {hasil.surat.pemohon.nama} (
              {hasil.surat.pemohon.entitas}), terbit {formatTanggalID(hasil.surat.tanggal_terbit)}.
              Ditandatangani {hasil.surat.penandatangan_nama}, {hasil.surat.penandatangan_jabatan}.
            </p>
            <p className="mt-1">Cocokkan dengan isi surat yang Anda pegang.</p>
          </div>
        )}
        {hasil?.jenis === "tidak_ada" && (
          <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/12 px-4 py-3 text-sm text-ink">
            Kode ini tidak terdaftar. Periksa lagi penulisannya sebelum menyimpulkan surat tidak sah.
          </p>
        )}
        {hasil?.jenis === "gagal" && (
          <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/12 px-4 py-3 text-sm text-ink">
            {hasil.pesan}
          </p>
        )}
      </div>
    </div>
  );
}
