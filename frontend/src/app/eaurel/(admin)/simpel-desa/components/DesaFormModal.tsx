"use client";

import { useState } from "react";
import { BButton, BModal, StatusBadge } from "@/components/items/UIPrimitives";
import { PilihIrban, useWilayahSaya } from "@/components/items/PilihIrban";
import { FormField, inputCls, textareaCls } from "@/components/items/FormField";
import { DESA_KOSONG } from "../services/desaService";
import {
  hitungRisiko,
  KECAMATAN,
  melebihiPagu,
  STATUS_PENGAWASAN,
  TANDA_RISIKO,
  type DesaInput,
  type DesaItem,
} from "../types";

export const TONE_RISIKO = { Tinggi: "danger", Sedang: "warning", Rendah: "success" } as const;

const NOMINAL = [
  { key: "pagu_dana_desa", label: "Pagu Dana Desa (Rp)" },
  { key: "pagu_add", label: "Pagu ADD (Rp)" },
  { key: "realisasi", label: "Realisasi (Rp)" },
] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  initial: DesaItem | null;
  tahun: number;
  onSubmit: (data: DesaInput) => void;
  loading: boolean;
}

function DesaForm({ initial, tahun, onClose, onSubmit, loading }: Omit<Props, "open">) {
  const wilayahSaya = useWilayahSaya();
  const [form, setForm] = useState<DesaInput>(
    () => initial ?? { ...DESA_KOSONG, tahun, irban_id: wilayahSaya },
  );
  const set = (patch: Partial<DesaInput>) => setForm((f) => ({ ...f, ...patch }));
  const { risiko } = hitungRisiko(form);

  return (
    <form
      className="space-y-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ ...form, catatan: form.catatan?.trim() || null });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Kecamatan">
          <select
            className={inputCls}
            value={form.kecamatan}
            onChange={(e) => set({ kecamatan: e.target.value })}
            required
          >
            <option value="">Pilih kecamatan</option>
            {KECAMATAN.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Nama Desa">
          <input
            className={inputCls}
            value={form.desa}
            onChange={(e) => set({ desa: e.target.value })}
            minLength={2}
            maxLength={120}
            required
          />
        </FormField>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {NOMINAL.map((n) => (
          <FormField key={n.key} label={n.label}>
            <input
              type="number"
              min={0}
              className={inputCls}
              value={form[n.key]}
              onChange={(e) => set({ [n.key]: Number(e.target.value) })}
            />
          </FormField>
        ))}
      </div>
      <fieldset className="rounded-xl border border-line p-3.5">
        <legend className="px-1.5 text-[11px] font-bold text-muted">Tanda risiko</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TANDA_RISIKO.map((t) => (
            <label key={t.key} className="flex cursor-pointer items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                className="size-4 accent-[var(--brand)]"
                checked={form[t.key]}
                onChange={(e) => set({ [t.key]: e.target.checked })}
              />
              {t.label}
            </label>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-xs text-muted">
          <StatusBadge label={`Risiko ${risiko}`} tone={TONE_RISIKO[risiko]} />
          {melebihiPagu(form) && "Realisasi melebihi pagu, dihitung sebagai satu tanda."}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <PilihIrban
          value={form.irban_id}
          onChange={(irban_id) => set({ irban_id })}
        />
        <FormField label="Status Pengawasan">
          <select
            className={inputCls}
            value={form.status_pengawasan}
            onChange={(e) => set({ status_pengawasan: e.target.value })}
          >
            {STATUS_PENGAWASAN.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField label="Catatan">
        <textarea
          rows={3}
          maxLength={2000}
          className={textareaCls}
          value={form.catatan ?? ""}
          onChange={(e) => set({ catatan: e.target.value })}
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

export function DesaFormModal({ open, ...props }: Props) {
  return (
    <BModal
      open={open}
      onClose={props.onClose}
      title={props.initial ? "Ubah Data Desa" : "Tambah Desa"}
      subtitle={`Tahun ${props.tahun}`}
      maxWidth="max-w-xl"
    >
      <DesaForm key={props.initial?.id ?? "new"} {...props} />
    </BModal>
  );
}
