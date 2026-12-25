"use client";

import { useState } from "react";
import { BButton, BModal } from "@/components/items/UIPrimitives";
import type { JenisPengawasan, LevelRisiko, PkptInput, PkptItem, StatusPkpt } from "../types";

interface PkptFormModalProps {
  open: boolean;
  onClose: () => void;
  initial?: PkptItem | null;
  onSubmit: (data: PkptInput) => void;
  loading?: boolean;
}

const JENIS_OPTIONS: JenisPengawasan[] = [
  "Audit Kinerja",
  "Audit Ketaatan",
  "Reviu",
  "Probity Audit",
  "Audit Investigasi",
  "Monitoring",
  "Asistensi",
];

const EMPTY: PkptInput = {
  kegiatan: "",
  jenis: "Audit Ketaatan",
  objek: "",
  jadwal: "Jul–Agu",
  hariOrang: 30,
  anggaran: 50_000_000,
  pelaksana: "Irban I",
  risiko: "Sedang",
  realisasi: 0,
  status: "Terjadwal",
};

function PkptFormInner({
  initial,
  onClose,
  onSubmit,
  loading,
}: {
  initial?: PkptItem | null;
  onClose: () => void;
  onSubmit: (data: PkptInput) => void;
  loading?: boolean;
}) {
  const [form, setForm] = useState<PkptInput>(
    initial
      ? {
          kegiatan: initial.kegiatan,
          jenis: initial.jenis,
          objek: initial.objek,
          jadwal: initial.jadwal,
          hariOrang: initial.hariOrang,
          anggaran: initial.anggaran,
          pelaksana: initial.pelaksana,
          risiko: initial.risiko,
          realisasi: initial.realisasi,
          status: initial.status,
        }
      : EMPTY,
  );

  const inputCls =
    "h-10 w-full rounded-xl border border-line bg-canvas px-3 text-xs text-ink outline-none focus:border-brand";
  const labelCls = "mb-1 block text-[11px] font-bold text-muted";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="space-y-3.5"
    >
      <div>
        <label className={labelCls}>Nama Kegiatan</label>
        <input
          className={inputCls}
          value={form.kegiatan}
          onChange={(e) => setForm({ ...form, kegiatan: e.target.value })}
          placeholder="Contoh: Audit ketaatan pengelolaan kas OPD"
          required
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Jenis Pengawasan</label>
          <select
            className={inputCls}
            value={form.jenis}
            onChange={(e) => setForm({ ...form, jenis: e.target.value as JenisPengawasan })}
          >
            {JENIS_OPTIONS.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Objek Pemeriksaan</label>
          <input
            className={inputCls}
            value={form.objek}
            onChange={(e) => setForm({ ...form, objek: e.target.value })}
            placeholder="Contoh: 10 OPD / 25 Puskesmas"
            required
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className={labelCls}>Jadwal</label>
          <input
            className={inputCls}
            value={form.jadwal}
            onChange={(e) => setForm({ ...form, jadwal: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Hari-Orang (HOK)</label>
          <input
            type="number"
            className={inputCls}
            value={form.hariOrang}
            onChange={(e) => setForm({ ...form, hariOrang: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className={labelCls}>Realisasi (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            className={inputCls}
            value={form.realisasi}
            onChange={(e) => setForm({ ...form, realisasi: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Anggaran (Rp)</label>
          <input
            type="number"
            className={inputCls}
            value={form.anggaran}
            onChange={(e) => setForm({ ...form, anggaran: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className={labelCls}>Pelaksana / Irban</label>
          <input
            className={inputCls}
            value={form.pelaksana}
            onChange={(e) => setForm({ ...form, pelaksana: e.target.value })}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Tingkat Risiko</label>
          <select
            className={inputCls}
            value={form.risiko}
            onChange={(e) => setForm({ ...form, risiko: e.target.value as LevelRisiko })}
          >
            <option value="Tinggi">Tinggi</option>
            <option value="Sedang">Sedang</option>
            <option value="Rendah">Rendah</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Status</label>
          <select
            className={inputCls}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as StatusPkpt })}
          >
            <option value="Terjadwal">Terjadwal</option>
            <option value="Berjalan">Berjalan</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <BButton type="button" variant="secondary" onClick={onClose}>
          Batal
        </BButton>
        <BButton type="submit" disabled={loading}>
          {initial ? "Simpan Perubahan" : "Tambah Kegiatan"}
        </BButton>
      </div>
    </form>
  );
}

export function PkptFormModal({ open, onClose, initial, onSubmit, loading }: PkptFormModalProps) {
  return (
    <BModal
      open={open}
      onClose={onClose}
      title={initial ? "Ubah Kegiatan PKPT" : "Tambah Kegiatan PKPT"}
      subtitle="Data tersinkronisasi sebagai referensi read-only bagi SIPATUH"
      maxWidth="max-w-xl"
    >
      <PkptFormInner
        key={initial?.id ?? "new"}
        initial={initial}
        onClose={onClose}
        onSubmit={onSubmit}
        loading={loading}
      />
    </BModal>
  );
}
