"use client";

import { useState } from "react";
import { Pencil, UserPlus } from "lucide-react";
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ea-eyebrow">Administrasi</p>
          <h1 className="mt-1 ea-judul">Pengguna</h1>
          <p className="mt-1 max-w-2xl text-xs text-muted">
            Akun dan kata sandi berasal dari EGOV. Di sini diatur siapa yang boleh memakai e-Aurel,
            perannya, dan wilayah Irban yang bisa dilihat.
          </p>
        </div>
        <BButton onClick={() => setForm({ pengguna: null })} disabled={!result || result.isMock}>
          <UserPlus size={15} /> Daftarkan akun
        </BButton>
      </div>

      <MockNotice
        show={result?.isMock}
        text="Data contoh. Backend tidak terjangkau, jadi hak akses tidak bisa diubah."
      />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      <div className="ea-card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr>
              <th>Username</th>
              <th>NIP</th>
              <th>Peran</th>
              <th>Wilayah</th>
              <th>Status</th>
              <th className="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.length === 0 && !error && (
              <TableStateRow colSpan={6} loading={isPending} text="Belum ada akun terdaftar." />
            )}
            {items.map((u) => (
              <tr key={u.id}>
                <td className="font-bold">
                  {u.username}
                  {u.nama_display && (
                    <span className="block font-normal text-muted">{u.nama_display}</span>
                  )}
                </td>
                <td className="font-mono">{u.nip ?? "–"}</td>
                <td>
                  {PERAN_PENGGUNA.find((p) => p.id === u.role)?.nama ?? u.role}
                </td>
                <td>{namaIrban(u.irban_id) || "Semua"}</td>
                <td>
                  <StatusBadge
                    label={u.is_active ? "Aktif" : "Nonaktif"}
                    tone={u.is_active ? "success" : "danger"}
                  />
                </td>
                <td className="text-right">
                  <BButton
                    size="sm"
                    variant="secondary"
                    disabled={result?.isMock || !bolehAtur(u.role)}
                    onClick={() => setForm({ pengguna: u })}
                  >
                    <Pencil size={13} /> Ubah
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
