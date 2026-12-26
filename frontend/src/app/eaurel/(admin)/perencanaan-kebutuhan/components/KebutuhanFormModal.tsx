"use client";

import { useState } from "react";
import { FormField, inputCls, textareaCls } from "@/components/items/FormField";
import { PilihIrban, useWilayahSaya } from "@/components/items/PilihIrban";
import { BButton, BModal } from "@/components/items/UIPrimitives";
import { formatRupiah } from "@/utilities/format";
import { PilihPkpt } from "../../pkpt/components/PilihPkpt";
import { KEBUTUHAN_KOSONG } from "../kebutuhanService";
import {
  KATEGORI,
  PRIORITAS,
  STATUS_KEBUTUHAN,
  type KebutuhanInput,
  type KebutuhanItem,
} from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  initial: KebutuhanItem | null;
  tahun: number;
  bolehMemutuskan: boolean;
  onSubmit: (data: KebutuhanInput) => void;
  loading: boolean;
}

function KebutuhanForm({
  initial,
  tahun,
  bolehMemutuskan,
  onClose,
  onSubmit,
  loading,
}: Omit<Props, "open">) {
  const wilayahSaya = useWilayahSaya();
  const [form, setForm] = useState<KebutuhanInput>(
    () => initial ?? { ...KEBUTUHAN_KOSONG, tahun, irban_id: wilayahSaya },
  );
  const set = (patch: Partial<KebutuhanInput>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <form
      className="space-y-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ ...form, catatan: form.catatan?.trim() || null });
      }}
    >
      <FormField label="Uraian Kebutuhan">
        <input
          className={inputCls}
          value={form.uraian}
          onChange={(e) => set({ uraian: e.target.value })}
          placeholder="Contoh: Diklat sertifikasi auditor ahli muda"
          minLength={3}
          maxLength={255}
          required
        />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Kategori">
          <select
            className={inputCls}
            value={form.kategori}
            onChange={(e) => set({ kategori: e.target.value })}
          >
            {KATEGORI.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </FormField>
        <PilihPkpt
          tahun={form.tahun}
          value={form.pkpt_id}
          onChange={(pkpt_id) => set({ pkpt_id })}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField label="Jumlah">
          <input
            type="number"
            min={1}
            max={100000}
            className={inputCls}
            value={form.jumlah}
            onChange={(e) => set({ jumlah: Number(e.target.value) })}
            required
          />
        </FormField>
        <FormField label="Satuan">
          <input
            className={inputCls}
            value={form.satuan}
            onChange={(e) => set({ satuan: e.target.value })}
            placeholder="orang, unit, paket"
            maxLength={30}
            required
          />
        </FormField>
        <FormField label="Harga Satuan (Rp)">
          <input
            type="number"
            min={0}
            className={inputCls}
            value={form.harga_satuan}
            onChange={(e) => set({ harga_satuan: Number(e.target.value) })}
          />
        </FormField>
      </div>
      <p className="rounded-xl border border-line px-3.5 py-2.5 text-xs text-muted">
        Perkiraan biaya{" "}
        <span className="font-bold text-ink">{formatRupiah(form.jumlah * form.harga_satuan)}</span>
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField label="Prioritas">
          <select
            className={inputCls}
            value={form.prioritas}
            onChange={(e) => set({ prioritas: e.target.value as KebutuhanInput["prioritas"] })}
          >
            {PRIORITAS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </FormField>
        <PilihIrban
          value={form.irban_id}
          onChange={(irban_id) => set({ irban_id })}
          kosong="Seluruh Inspektorat"
        />
        <FormField label="Status">
          <select
            className={inputCls}
            value={form.status}
            onChange={(e) => set({ status: e.target.value as KebutuhanInput["status"] })}
            disabled={!bolehMemutuskan}
          >
            {STATUS_KEBUTUHAN.map((s) => (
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

export function KebutuhanFormModal({ open, ...props }: Props) {
  return (
    <BModal
      open={open}
      onClose={props.onClose}
      title={props.initial ? "Ubah Usulan Kebutuhan" : "Tambah Usulan Kebutuhan"}
      subtitle={`Tahun ${props.tahun}`}
      maxWidth="max-w-xl"
    >
      <KebutuhanForm key={props.initial?.id ?? "new"} {...props} />
    </BModal>
  );
}
