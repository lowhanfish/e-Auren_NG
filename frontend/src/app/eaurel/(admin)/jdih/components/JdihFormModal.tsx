"use client";

import { useState } from "react";
import { BButton, BModal } from "@/components/items/UIPrimitives";
import { FormField, inputCls, textareaCls } from "@/components/items/FormField";
import { JENIS_JDIH, type JdihInput } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: JdihInput) => void;
  loading: boolean;
}

function JdihForm({ onClose, onSubmit, loading }: Omit<Props, "open">) {
  const [form, setForm] = useState<JdihInput>({
    nomor_peraturan: "",
    judul: "",
    jenis: "Peraturan Bupati",
    tahun: new Date().getFullYear(),
    ringkasan: null,
    file_url: null,
    status_berlaku: "Berlaku",
  });
  const set = (patch: Partial<JdihInput>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <form
      className="space-y-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
    >
      <FormField label="Nomor Peraturan">
        <input
          className={inputCls}
          value={form.nomor_peraturan}
          onChange={(e) => set({ nomor_peraturan: e.target.value })}
          minLength={3}
          maxLength={120}
          required
        />
      </FormField>
      <FormField label="Judul">
        <input
          className={inputCls}
          value={form.judul}
          onChange={(e) => set({ judul: e.target.value })}
          minLength={5}
          maxLength={300}
          required
        />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField label="Jenis">
          <select
            className={inputCls}
            value={form.jenis}
            onChange={(e) => set({ jenis: e.target.value })}
          >
            {JENIS_JDIH.map((j) => (
              <option key={j}>{j}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Tahun">
          <input
            type="number"
            min={1990}
            max={2035}
            className={inputCls}
            value={form.tahun}
            onChange={(e) => set({ tahun: Number(e.target.value) })}
            required
          />
        </FormField>
        <FormField label="Status">
          <select
            className={inputCls}
            value={form.status_berlaku}
            onChange={(e) => set({ status_berlaku: e.target.value })}
          >
            <option>Berlaku</option>
            <option>Diubah</option>
            <option>Dicabut</option>
          </select>
        </FormField>
      </div>
      <FormField label="Tautan Dokumen (opsional)">
        <input
          type="url"
          className={inputCls}
          value={form.file_url ?? ""}
          onChange={(e) => set({ file_url: e.target.value || null })}
          maxLength={500}
          placeholder="https://"
        />
      </FormField>
      <FormField label="Ringkasan (opsional)">
        <textarea
          rows={3}
          className={textareaCls}
          value={form.ringkasan ?? ""}
          onChange={(e) => set({ ringkasan: e.target.value || null })}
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

export function JdihFormModal({ open, ...props }: Props) {
  return (
    <BModal open={open} onClose={props.onClose} title="Tambah Regulasi" maxWidth="max-w-xl">
      <JdihForm {...props} />
    </BModal>
  );
}
