"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { BButton } from "@/components/items/UIPrimitives";
import { FormField, inputCls, textareaCls } from "@/components/items/FormField";
import { formatPeriodeBulan } from "@/utilities/format";
import { useSpjList } from "../../pengawasan-spj/hooks/useSpj";
import { useAnalyzeDokumen } from "../hooks/useAuditAi";
import type { AnalyzeInput } from "../types";

const LAMPIRAN = ["KAK", "SPJ", "SSP"];

const EMPTY: AnalyzeInput = {
  spj_id: null,
  judul_dokumen: "",
  teks_dokumen: "",
  nilai_pagu: 0,
  nilai_realisasi: 0,
  jumlah_kwitansi: 0,
  lampiran_wajib: [],
  nomor_kwitansi_list: [],
};

export function AnalyzeForm() {
  const { data: spj } = useSpjList();
  const analyzeMut = useAnalyzeDokumen();
  const [form, setForm] = useState<AnalyzeInput>(EMPTY);
  const [kwitansi, setKwitansi] = useState("");
  const set = (patch: Partial<AnalyzeInput>) => setForm((f) => ({ ...f, ...patch }));

  const pilihSpj = (id: string) => {
    const item = spj?.data.find((s) => s.id === id);
    if (!item) return set({ spj_id: null });
    set({
      spj_id: item.id,
      judul_dokumen: `${item.nomor_spj} ${item.opd_nama}`,
      nilai_pagu: item.nilai_pagu,
      nilai_realisasi: item.nilai_realisasi,
      jumlah_kwitansi: item.jumlah_kwitansi,
    });
  };

  return (
    <form
      className="ea-card space-y-3.5 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        analyzeMut.mutate(
          {
            ...form,
            nomor_kwitansi_list: kwitansi
              .split(/[\n,;]/)
              .map((s) => s.trim())
              .filter(Boolean),
          },
          {
            onSuccess: () => {
              setForm(EMPTY);
              setKwitansi("");
            },
          },
        );
      }}
    >
      <div className="grid gap-3 md:grid-cols-2">
        <FormField label="Ambil dari SPJ (opsional)">
          <select
            className={inputCls}
            value={form.spj_id ?? ""}
            onChange={(e) => pilihSpj(e.target.value)}
          >
            <option value="">Isi manual</option>
            {spj?.data.map((s) => (
              <option key={s.id} value={s.id}>
                {s.opd_nama} · {formatPeriodeBulan(s.periode_bulan)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Judul Dokumen">
          <input
            className={inputCls}
            value={form.judul_dokumen}
            onChange={(e) => set({ judul_dokumen: e.target.value })}
            minLength={3}
            maxLength={255}
            required
          />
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
      <FormField label="Isi / Uraian Dokumen">
        <textarea
          rows={5}
          className={textareaCls}
          value={form.teks_dokumen}
          onChange={(e) => set({ teks_dokumen: e.target.value })}
          placeholder="Tempel uraian SPJ, kontrak, atau KAK. Hindari data pribadi: teks ini dikirim ke Gemini bila kunci API aktif."
        />
      </FormField>
      <FormField label="Nomor Kwitansi (pisahkan dengan koma atau baris baru)">
        <textarea
          rows={2}
          className={textareaCls}
          value={kwitansi}
          onChange={(e) => setKwitansi(e.target.value)}
          placeholder="KW-01, KW-02"
        />
      </FormField>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset className="flex flex-wrap items-center gap-4 text-xs text-ink">
          <legend className="sr-only">Lampiran yang tersedia</legend>
          <span className="font-bold text-muted">Lampiran tersedia:</span>
          {LAMPIRAN.map((l) => (
            <label key={l} className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.lampiran_wajib.includes(l)}
                onChange={(e) =>
                  set({
                    lampiran_wajib: e.target.checked
                      ? [...form.lampiran_wajib, l]
                      : form.lampiran_wajib.filter((x) => x !== l),
                  })
                }
              />
              {l}
            </label>
          ))}
        </fieldset>
        <BButton type="submit" disabled={analyzeMut.isPending}>
          <Sparkles size={15} />
          {analyzeMut.isPending ? "Menganalisis..." : "Jalankan Audit Awal AI"}
        </BButton>
      </div>
    </form>
  );
}
