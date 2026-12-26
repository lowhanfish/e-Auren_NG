"use client";

import { FormField, inputCls } from "@/components/items/FormField";
import { IRBAN } from "@/constants/aplikasi";
import { useAuthStore } from "@/store/useAuthStore";

/** Admin Irban dan auditor selalu mencatat untuk wilayahnya sendiri; backend memastikan hal yang sama. */
export function useWilayahSaya(): string | null {
  return useAuthStore((s) =>
    s.user?.role === "ADMIN_IRBAN" || s.user?.role === "AUDITOR" ? (s.user.irbanId ?? null) : null,
  );
}

export function PilihIrban({
  value,
  onChange,
  kosong = "Belum ditentukan",
  disabled = false,
}: {
  value: string | null;
  onChange: (irban: string | null) => void;
  kosong?: string;
  disabled?: boolean;
}) {
  const wilayah = useWilayahSaya();
  return (
    <FormField label="Wilayah Irban">
      <select
        className={inputCls}
        value={wilayah ?? value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        disabled={disabled || wilayah !== null}
      >
        <option value="">{kosong}</option>
        {IRBAN.map((i) => (
          <option key={i.id} value={i.id}>
            {i.nama}
          </option>
        ))}
      </select>
    </FormField>
  );
}
