"use client";

import { useState } from "react";
import { BButton, BModal } from "@/components/items/UIPrimitives";
import { PilihIrban } from "@/components/items/PilihIrban";
import { FormField, inputCls, textareaCls } from "@/components/items/FormField";
import { PilihPkpt } from "../../pkpt/components/PilihPkpt";
import { STATUS_ST, type AgendaStInput, type AgendaStItem } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  initial: AgendaStItem | null;
  onSubmit: (data: AgendaStInput) => void;
  loading: boolean;
}

const EMPTY: AgendaStInput = {
  nomor_st: "",
  pkpt_id: null,
  judul_penugasan: "",
  objek_pemeriksaan: "",
  irban_id: null,
  tanggal_st: "",
  tanggal_mulai: "",
  tanggal_selesai: "",
  ketua_tim: "",
  susunan_tim: [],
  status: "Diterbitkan",
};

function AgendaStForm({ initial, onClose, onSubmit, loading }: Omit<Props, "open">) {
  const [form, setForm] = useState<AgendaStInput>(() => {
    if (!initial) return EMPTY;
    const { id: _id, ...rest } = initial;
    void _id;
    return rest;
  });
  const [tim, setTim] = useState(form.susunan_tim.join("\n"));
  const set = (patch: Partial<AgendaStInput>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <form
      className="space-y-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          ...form,
          susunan_tim: tim
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Nomor ST">
          <input
            className={inputCls}
            value={form.nomor_st}
            onChange={(e) => set({ nomor_st: e.target.value })}
            minLength={3}
            maxLength={100}
            disabled={Boolean(initial)}
            required
          />
        </FormField>
        <FormField label="Tanggal ST">
          <input
            type="date"
            className={inputCls}
            value={form.tanggal_st}
            onChange={(e) => set({ tanggal_st: e.target.value })}
            disabled={Boolean(initial)}
            required
          />
        </FormField>
      </div>
      <PilihPkpt
        tahun={Number(form.tanggal_st.slice(0, 4)) || new Date().getFullYear()}
        value={form.pkpt_id}
        onChange={(pkpt_id) => set({ pkpt_id })}
      />
      <FormField label="Judul Penugasan">
        <input
          className={inputCls}
          value={form.judul_penugasan}
          onChange={(e) => set({ judul_penugasan: e.target.value })}
          minLength={3}
          maxLength={255}
          required
        />
      </FormField>
      <FormField label="Objek Pemeriksaan">
        <input
          className={inputCls}
          value={form.objek_pemeriksaan}
          onChange={(e) => set({ objek_pemeriksaan: e.target.value })}
          minLength={2}
          maxLength={255}
          required
        />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Tanggal Mulai">
          <input
            type="date"
            className={inputCls}
            value={form.tanggal_mulai}
            onChange={(e) => set({ tanggal_mulai: e.target.value })}
            required
          />
        </FormField>
        <FormField label="Tanggal Selesai">
          <input
            type="date"
            className={inputCls}
            value={form.tanggal_selesai}
            min={form.tanggal_mulai || undefined}
            onChange={(e) => set({ tanggal_selesai: e.target.value })}
            required
          />
        </FormField>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField label="Ketua Tim">
          <input
            className={inputCls}
            value={form.ketua_tim}
            onChange={(e) => set({ ketua_tim: e.target.value })}
            minLength={2}
            maxLength={150}
            required
          />
        </FormField>
        <PilihIrban
          value={form.irban_id}
          onChange={(irban_id) => set({ irban_id })}
          kosong="Lintas Irban"
        />
        <FormField label="Status">
          <select
            className={inputCls}
            value={form.status}
            onChange={(e) => set({ status: e.target.value })}
          >
            {STATUS_ST.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField label="Anggota Tim (satu nama per baris)">
        <textarea
          rows={3}
          className={textareaCls}
          value={tim}
          onChange={(e) => setTim(e.target.value)}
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

export function AgendaStFormModal({ open, ...props }: Props) {
  return (
    <BModal
      open={open}
      onClose={props.onClose}
      title={props.initial ? "Ubah Surat Tugas" : "Tambah Surat Tugas"}
      maxWidth="max-w-xl"
    >
      <AgendaStForm key={props.initial?.id ?? "new"} {...props} />
    </BModal>
  );
}
