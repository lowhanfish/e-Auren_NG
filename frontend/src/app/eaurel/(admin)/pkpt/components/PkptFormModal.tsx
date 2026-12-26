"use client";

import { useState } from "react";
import { BButton, BModal } from "@/components/items/UIPrimitives";
import { PilihIrban } from "@/components/items/PilihIrban";
import type { JenisPengawasan, LevelRisiko, PkptInput, PkptItem, StatusPkpt } from "../types";

interface PkptFormModalProps {
  open: boolean;
  onClose: () => void;
  initial?: PkptItem | null;
  onSubmit: (data: PkptInput) => void;
  loading?: boolean;
  tahun: number;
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

const EMPTY: Omit<PkptInput, "tahun"> = {
  kegiatan: "",
  jenis: "Audit Ketaatan",
  objek: "",
  jadwal: "Jul–Agu",
  hariOrang: 30,
  anggaran: 50_000_000,
  pelaksana: "",
  irban_id: null,
  risiko: "Sedang",
  realisasi: 0,
  status: "Terjadwal",
};

function PkptFormInner({
  initial,
  onClose,
  onSubmit,
  loading,
  tahun,
}: {
  tahun: number;
  initial?: PkptItem | null;
  onClose: () => void;
  onSubmit: (data: PkptInput) => void;
  loading?: boolean;
}) {
  const [form, setForm] = useState<PkptInput>(
    initial
      ? {
          tahun: initial.tahun,
          kegiatan: initial.kegiatan,
          jenis: initial.jenis,
          objek: initial.objek,
          jadwal: initial.jadwal,
          hariOrang: initial.hariOrang,
          anggaran: initial.anggaran,
          pelaksana: initial.pelaksana,
          irban_id: initial.irban_id,
          risiko: initial.risiko,
          realisasi: initial.realisasi,
          status: initial.status,
        }
      : { ...EMPTY, tahun },
  );

  const inputCls =
    "h-10 w-full rounded-xl border border-line bg-canvas px-3 text-xs text-ink outline-none focus:border-brand";
  const labelCls = "mb-1.5 block text-xs font-semibold text-ink";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="space-y-3.5"
    >
      <div>
        <label htmlFor="pkptformmodal-1" className={labelCls}>Nama Kegiatan</label>
        <input
          id="pkptformmodal-1"
          className={inputCls}
          value={form.kegiatan}
          onChange={(e) => setForm({ ...form, kegiatan: e.target.value })}
          placeholder="Contoh: Audit ketaatan pengelolaan kas OPD"
          required
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pkptformmodal-2" className={labelCls}>Jenis Pengawasan</label>
          <select
            id="pkptformmodal-2"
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
          <label htmlFor="pkptformmodal-3" className={labelCls}>Objek Pemeriksaan</label>
          <input
            id="pkptformmodal-3"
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
          <label htmlFor="pkptformmodal-4" className={labelCls}>Jadwal</label>
          <input
            id="pkptformmodal-4"
            className={inputCls}
            value={form.jadwal}
            onChange={(e) => setForm({ ...form, jadwal: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="pkptformmodal-5" className={labelCls}>Hari-Orang (HOK)</label>
          <input
            id="pkptformmodal-5"
            type="number"
            className={inputCls}
            value={form.hariOrang}
            onChange={(e) => setForm({ ...form, hariOrang: Number(e.target.value) })}
          />
        </div>
        <div>
          <label htmlFor="pkptformmodal-6" className={labelCls}>Realisasi (%)</label>
          <input
            id="pkptformmodal-6"
            type="number"
            min={0}
            max={100}
            className={inputCls}
            value={form.realisasi}
            onChange={(e) => setForm({ ...form, realisasi: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="pkptformmodal-7" className={labelCls}>Anggaran (Rp)</label>
          <input
            id="pkptformmodal-7"
            type="number"
            className={inputCls}
            value={form.anggaran}
            onChange={(e) => setForm({ ...form, anggaran: Number(e.target.value) })}
          />
        </div>
        <div>
          <label htmlFor="pkptformmodal-8" className={labelCls}>Pelaksana</label>
          <input
            id="pkptformmodal-8"
            className={inputCls}
            value={form.pelaksana}
            onChange={(e) => setForm({ ...form, pelaksana: e.target.value })}
            placeholder="Contoh: Irban I, Irves"
            minLength={2}
            required
          />
        </div>
        <PilihIrban
          value={form.irban_id}
          onChange={(irban_id) => setForm({ ...form, irban_id })}
          kosong="Lintas Irban"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pkptformmodal-9" className={labelCls}>Tingkat Risiko</label>
          <select
            id="pkptformmodal-9"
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
          <label htmlFor="pkptformmodal-10" className={labelCls}>Status</label>
          <select
            id="pkptformmodal-10"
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

export function PkptFormModal({ open, onClose, initial, onSubmit, loading, tahun }: PkptFormModalProps) {
  return (
    <BModal
      open={open}
      onClose={onClose}
      title={`${initial ? "Ubah" : "Tambah"} Kegiatan PKPT ${initial?.tahun ?? tahun}`}
      maxWidth="max-w-xl"
    >
      <PkptFormInner
        key={initial?.id ?? "new"}
        initial={initial}
        onClose={onClose}
        onSubmit={onSubmit}
        loading={loading}
        tahun={tahun}
      />
    </BModal>
  );
}
