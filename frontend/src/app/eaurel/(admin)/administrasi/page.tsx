"use client";

import { useState } from "react";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";
import { namaIrban } from "@/constants/aplikasi";
import { PenggunaModal } from "./PenggunaModal";
import { PERAN_PENGGUNA, useBolehAtur, useDaftarPengguna, type Pengguna } from "./usePengguna";

export default function AdministrasiPage() {
  const { data: result, isPending, error, refetch } = useDaftarPengguna();
  const [form, setForm] = useState<{ pengguna: Pengguna | null } | null>(null);
  const bolehAtur = useBolehAtur();
  const items = result?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Administrasi</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Pengguna</h1>
          <p className="mt-1 max-w-2xl text-xs text-muted">
            Akun dan kata sandi berasal dari EGOV. Di sini diatur siapa yang boleh memakai e-Aurel,
            perannya, dan wilayah Irban yang bisa dilihat.
          </p>
        </div>
        <BButton onClick={() => setForm({ pengguna: null })} disabled={!result || result.isMock}>
          Daftarkan akun
        </BButton>
      </div>

      <MockNotice
        show={result?.isMock}
        text="Data contoh. Backend tidak terjangkau, jadi hak akses tidak bisa diubah."
      />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3.5">Username</th>
              <th className="px-3 py-3.5">NIP</th>
              <th className="px-3 py-3.5">Peran</th>
              <th className="px-3 py-3.5">Wilayah</th>
              <th className="px-3 py-3.5">Status</th>
              <th className="px-3 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.length === 0 && !error && (
              <TableStateRow colSpan={6} loading={isPending} text="Belum ada akun terdaftar." />
            )}
            {items.map((u) => (
              <tr key={u.id}>
                <td className="px-3 py-3.5 font-bold">
                  {u.username}
                  {u.nama_display && (
                    <span className="block font-normal text-muted">{u.nama_display}</span>
                  )}
                </td>
                <td className="px-3 py-3.5 font-mono">{u.nip ?? "–"}</td>
                <td className="px-3 py-3.5">
                  {PERAN_PENGGUNA.find((p) => p.id === u.role)?.nama ?? u.role}
                </td>
                <td className="px-3 py-3.5">{namaIrban(u.irban_id) || "Semua"}</td>
                <td className="px-3 py-3.5">
                  <StatusBadge
                    label={u.is_active ? "Aktif" : "Nonaktif"}
                    tone={u.is_active ? "success" : "danger"}
                  />
                </td>
                <td className="px-3 py-3.5 text-right">
                  <BButton
                    size="sm"
                    variant="secondary"
                    disabled={result?.isMock || !bolehAtur(u.role)}
                    onClick={() => setForm({ pengguna: u })}
                  >
                    Ubah
                  </BButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && <PenggunaModal pengguna={form.pengguna} onClose={() => setForm(null)} />}
    </div>
  );
}
