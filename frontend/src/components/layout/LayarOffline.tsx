"use client";

import { useState } from "react";
import { BButton } from "@/components/items/UIPrimitives";
import { LABEL_PERAN } from "@/constants/aplikasi";
import { useAuthStore } from "@/store/useAuthStore";
import type { UserRole } from "@/types/global";

const PERAN: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR", "BUPATI", "PEMOHON_ASN"];

/** Pilihan melihat data contoh, hanya ditawarkan saat server tidak terjangkau. */
export function PilihanContoh({ onBuka }: { onBuka?: (role: UserRole) => void }) {
  const bukaContoh = useAuthStore((s) => s.bukaContoh);
  const [role, setRole] = useState<UserRole>("SUPER_ADMIN");
  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="min-w-0 flex-1 text-xs text-muted">
        Lihat contoh sebagai
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink"
        >
          {PERAN.map((r) => (
            <option key={r} value={r}>
              {LABEL_PERAN[r]}
            </option>
          ))}
        </select>
      </label>
      <BButton
        type="button"
        variant="secondary"
        onClick={() => {
          bukaContoh(role);
          onBuka?.(role);
        }}
      >
        Buka data contoh
      </BButton>
    </div>
  );
}

export function LayarOffline() {
  const pulihkan = useAuthStore((s) => s.pulihkan);
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-5">
      <div className="ea-card w-full max-w-md p-6">
        <h1 className="text-lg font-semibold text-ink">Server e-Aurel tidak terjangkau</h1>
        <p className="mb-5 mt-2 text-sm text-muted">
          Periksa jaringan Anda, lalu coba lagi. Data tidak bisa dibuka sampai server menjawab.
        </p>
        <BButton onClick={() => void pulihkan()}>Coba lagi</BButton>
        <div className="mt-6 border-t border-line pt-5">
          <PilihanContoh />
        </div>
      </div>
    </main>
  );
}
