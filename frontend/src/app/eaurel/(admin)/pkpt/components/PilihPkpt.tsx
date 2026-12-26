"use client";

import { FormField, inputCls } from "@/components/items/FormField";
import { usePkptRujukan } from "../hooks/usePkpt";

export function PilihPkpt({
  tahun,
  value,
  onChange,
}: {
  tahun: number;
  value: string | null;
  onChange: (pkptId: string | null) => void;
}) {
  const { data, isPending } = usePkptRujukan(tahun);
  const daftar = data?.data ?? [];
  const hilang = value && !isPending && !daftar.some((p) => p.id === value);
  return (
    <FormField label={`Kegiatan PKPT ${tahun}`}>
      <select
        className={inputCls}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
      >
        <option value="">Di luar PKPT</option>
        {hilang && <option value={value}>Kegiatan tahun atau wilayah lain</option>}
        {daftar.map((p) => (
          <option key={p.id} value={p.id}>
            {p.kegiatan}
          </option>
        ))}
      </select>
    </FormField>
  );
}
