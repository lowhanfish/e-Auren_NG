"use client";

import { useState } from "react";
import { BButton, BModal } from "@/components/items/UIPrimitives";
import { FormField, inputCls, textareaCls } from "@/components/items/FormField";
import { KELENGKAPAN_SPJ, STATUS_SPJ, type SpjInput, type SpjItem } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  initial: SpjItem | null;
  onSubmit: (data: SpjInput) => void;
  loading: boolean;
}

const EMPTY: SpjInput = {
  periode_bulan: "",
  opd_nama: "",
  nomor_spj: "",
  nilai_pagu: 0,
  nilai_realisasi: 0,
  jumlah_kwitansi: 0,
  kelengkapan_lampiran: "Lengkap",
  irban_id: null,
  status_verifikasi: "Menunggu Reviu",
  catatan_auditor: null,
};

function SpjForm({ initial, onClose, onSubmit, loading }: Omit<Props, "open">) {
  const [form, setForm] = useState<SpjInput>(() => {
    if (!initial) return EMPTY;
    const { id: _id, ...rest } = initial;
    void _id;
    return rest;
  });
  const set = (patch: Partial<SpjInput>) => setForm((f) => ({ ...f, ...patch }));
  // Backend tidak mengizinkan identitas dokumen berubah setelah dibuat
  const locked = Boolean(initial);

  return (
    <form
      className="space-y-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ ...form, catatan_auditor: form.catatan_auditor?.trim() || null });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Nama OPD">
          <input
            className={inputCls}
            value={form.opd_nama}
            onChange={(e) => set({ opd_nama: e.target.value })}
            minLength={2}
            maxLength={200}
            disabled={locked}
            required
          />
        </FormField>
        <FormField label="Nomor SPJ">
          <input
            className={inputCls}
            value={form.nomor_spj}
            onChange={(e) => set({ nomor_spj: e.target.value })}
            minLength={3}
            maxLength={100}
            disabled={locked}
            required
          />
        </FormField>
        <FormField label="Periode (YYYY-MM)">
          <input
            className={inputCls}
            value={form.periode_bulan}
            onChange={(e) => set({ periode_bulan: e.target.value })}
            pattern="\d{4}-(0[1-9]|1[0-2])"
            title="Format tahun-bulan, contoh 2026-05"
            placeholder="2026-05"
            disabled={locked}
            required
          />
        </FormField>
        <FormField label="Wilayah Irban">
          <select
            className={inputCls}
            value={form.irban_id ?? ""}
            onChange={(e) => set({ irban_id: e.target.value || null })}
            disabled={locked}
          >
            <option value="">Belum ditentukan</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={`irban-${n}`}>
                Irban {n}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField label="Nilai Pagu (Rp)">
          <input
            type="number"
            min={0}
            className={inputCls}
            value={form.nilai_pagu}
            onChange={(e) => set({ nilai_pagu: Number(e.target.value) })}
          />
        </FormField>
        <FormField label="Nilai Realisasi (Rp)">
          <input
            type="number"
            min={0}
            className={inputCls}
            value={form.nilai_realisasi}
            onChange={(e) => set({ nilai_realisasi: Number(e.target.value) })}
          />
        </FormField>
        <FormField label="Jumlah Kwitansi">
          <input
            type="number"
            min={0}
            step={1}
            className={inputCls}
            value={form.jumlah_kwitansi}
            onChange={(e) => set({ jumlah_kwitansi: Number(e.target.value) })}
          />
        </FormField>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Kelengkapan Lampiran">
          <select
            className={inputCls}
            value={form.kelengkapan_lampiran}
            onChange={(e) => set({ kelengkapan_lampiran: e.target.value })}
          >
            {KELENGKAPAN_SPJ.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Status Verifikasi">
          <select
            className={inputCls}
            value={form.status_verifikasi}
            onChange={(e) => set({ status_verifikasi: e.target.value })}
          >
            {STATUS_SPJ.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField label="Catatan Auditor">
        <textarea
          rows={3}
          className={textareaCls}
          value={form.catatan_auditor ?? ""}
          onChange={(e) => set({ catatan_auditor: e.target.value })}
        />
      </FormField>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <BButton type="button" variant="secondary" onClick={onClose}>
          Batal
        </BButton>
        <BButton type="submit" disabled={loading}>
          {loading ? "Menyimpan..." : "Simpan"}
        </BButton>
      </div>
    </form>
  );
}

export function SpjFormModal({ open, ...props }: Props) {
  return (
    <BModal
      open={open}
      onClose={props.onClose}
      title={props.initial ? "Reviu SPJ" : "Tambah SPJ"}
      subtitle={props.initial?.nomor_spj}
      maxWidth="max-w-xl"
    >
      <SpjForm key={props.initial?.id ?? "new"} {...props} />
    </BModal>
  );
}
