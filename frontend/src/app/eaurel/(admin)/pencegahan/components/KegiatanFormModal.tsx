"use client";

import { useState } from "react";
import { BButton, BModal } from "@/components/items/UIPrimitives";
import { FormField, inputCls, textareaCls } from "@/components/items/FormField";
import { KEGIATAN_KOSONG } from "../services/pencegahanService";
import { PROGRAM, STATUS_KEGIATAN, type KegiatanInput, type KegiatanItem } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  initial: KegiatanItem | null;
  tahun: number;
  program: string;
  onSubmit: (data: KegiatanInput) => void;
  loading: boolean;
}

function KegiatanForm({
  initial,
  tahun,
  program,
  onClose,
  onSubmit,
  loading,
}: Omit<Props, "open">) {
  const [form, setForm] = useState<KegiatanInput>(
    () => initial ?? { ...KEGIATAN_KOSONG, tahun, program: program || KEGIATAN_KOSONG.program },
  );
  const set = (patch: Partial<KegiatanInput>) => setForm((f) => ({ ...f, ...patch }));
  const selesai = form.status === "Selesai";

  return (
    <form
      className="space-y-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          ...form,
          opd_nama: form.opd_nama?.trim() || null,
          hasil: form.hasil?.trim() || null,
          tautan_bukti: form.tautan_bukti?.trim() || null,
          catatan: form.catatan?.trim() || null,
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Program">
          <select
            className={inputCls}
            value={form.program}
            onChange={(e) => set({ program: e.target.value })}
          >
            {PROGRAM.map((p) => (
              <option key={p.kode}>{p.kode}</option>
            ))}
          </select>
        </FormField>
        <FormField label="OPD terkait (opsional)">
          <input
            className={inputCls}
            value={form.opd_nama ?? ""}
            onChange={(e) => set({ opd_nama: e.target.value })}
            maxLength={200}
          />
        </FormField>
      </div>
      <FormField label="Kegiatan">
        <input
          className={inputCls}
          value={form.kegiatan}
          onChange={(e) => set({ kegiatan: e.target.value })}
          minLength={2}
          maxLength={255}
          required
        />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Penanggung jawab">
          <input
            className={inputCls}
            value={form.penanggung_jawab}
            onChange={(e) => set({ penanggung_jawab: e.target.value })}
            minLength={2}
            maxLength={150}
            required
          />
        </FormField>
        <FormField label="Tenggat (opsional)">
          <input
            type="date"
            className={inputCls}
            value={form.tenggat ?? ""}
            onChange={(e) => set({ tenggat: e.target.value || null })}
          />
        </FormField>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField label="Status">
          <select
            className={inputCls}
            value={form.status}
            onChange={(e) => set({ status: e.target.value })}
          >
            {STATUS_KEGIATAN.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Capaian (%)">
          <input
            type="number"
            min={0}
            max={100}
            step={1}
            className={inputCls}
            value={selesai ? 100 : form.capaian}
            onChange={(e) => set({ capaian: Number(e.target.value) })}
            disabled={selesai}
          />
        </FormField>
        <FormField label="Nilai resmi (opsional)">
          <input
            className={inputCls}
            value={form.hasil ?? ""}
            onChange={(e) => set({ hasil: e.target.value })}
            maxLength={60}
            placeholder="Skor, predikat, atau level"
          />
        </FormField>
      </div>
      <FormField label="Tautan bukti (opsional)">
        <input
          type="url"
          pattern="https?://\S+"
          title="Alamat lengkap, diawali https://"
          className={inputCls}
          value={form.tautan_bukti ?? ""}
          onChange={(e) => set({ tautan_bukti: e.target.value })}
          maxLength={500}
          placeholder="https://"
        />
      </FormField>
      <FormField label="Catatan">
        <textarea
          rows={3}
          maxLength={2000}
          className={textareaCls}
          value={form.catatan ?? ""}
          onChange={(e) => set({ catatan: e.target.value })}
        />
      </FormField>
      {form.program === "UPG" && (
        <p className="text-[11px] text-muted">
          Jangan tulis nama pelapor gratifikasi di sini. Isian ini terbaca oleh semua petugas.
        </p>
      )}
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

export function KegiatanFormModal({ open, ...props }: Props) {
  return (
    <BModal
      open={open}
      onClose={props.onClose}
      title={props.initial ? "Ubah Kegiatan" : "Tambah Kegiatan"}
      subtitle={`Tahun ${props.tahun}`}
      maxWidth="max-w-xl"
    >
      <KegiatanForm key={props.initial?.id ?? "new"} {...props} />
    </BModal>
  );
}
