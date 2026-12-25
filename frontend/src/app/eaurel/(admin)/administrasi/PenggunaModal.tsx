"use client";

import { useState, type FormEvent } from "react";
import { ErrorNotice } from "@/components/items/DataNotice";
import { BButton, BModal } from "@/components/items/UIPrimitives";
import { IRBAN } from "@/constants/aplikasi";
import {
  PERAN_PENGGUNA,
  useBolehAtur,
  useCariEgov,
  useSimpanPengguna,
  type AkunEgov,
  type Pengguna,
} from "./usePengguna";

const inputCls =
  "mt-1.5 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink";

/** Tanpa `pengguna`, formulir mendaftarkan akun EGOV baru. */
export function PenggunaModal({
  pengguna,
  onClose,
}: {
  pengguna: Pengguna | null;
  onClose: () => void;
}) {
  const [akun, setAkun] = useState<AkunEgov | null>(null);
  const [ketik, setKetik] = useState("");
  const [cari, setCari] = useState("");
  const [role, setRole] = useState(pengguna?.role ?? "auditor");
  const [irban, setIrban] = useState(pengguna?.irban_id ?? "");
  const [aktif, setAktif] = useState(pengguna?.is_active ?? true);
  const hasil = useCariEgov(cari);
  const simpan = useSimpanPengguna(onClose);
  const bolehAtur = useBolehAtur();
  const perluIrban = role === "admin_irban" || role === "auditor";

  const submitCari = (e: FormEvent) => {
    e.preventDefault();
    setAkun(null);
    setCari(ketik.trim());
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const hak = { role, irban_id: perluIrban ? irban : null };
    if (pengguna) simpan.mutate({ id: pengguna.id, body: { ...hak, is_active: aktif } });
    else if (akun) simpan.mutate({ body: { ...hak, egov_user_id: akun.egov_user_id } });
  };

  return (
    <BModal
      open
      onClose={onClose}
      title={pengguna ? `Hak akses ${pengguna.username}` : "Daftarkan akun EGOV"}
    >
      {!pengguna && (
        <div className="mb-5">
          <form onSubmit={submitCari} className="flex items-end gap-2">
            <label className="flex-1 text-sm">
              Username atau NIP
              <input
                value={ketik}
                onChange={(e) => setKetik(e.target.value)}
                minLength={3}
                required
                className={inputCls}
              />
            </label>
            <BButton type="submit" variant="secondary">
              Cari
            </BButton>
          </form>
          <div className="mt-3 space-y-2">
            <ErrorNotice error={hasil.error} />
            {hasil.isFetching && <p className="text-xs text-muted">Mencari…</p>}
            {hasil.data?.data.length === 0 && (
              <p className="text-xs text-muted">Akun tidak ditemukan.</p>
            )}
            {hasil.data?.data.map((a) => (
              <label key={a.egov_user_id} className="flex items-center gap-3 py-1 text-sm">
                <input
                  type="radio"
                  name="akun"
                  disabled={a.terdaftar}
                  checked={akun?.egov_user_id === a.egov_user_id}
                  onChange={() => setAkun(a)}
                />
                <span>
                  {a.username}
                  <span className="block text-xs text-muted">
                    {a.terdaftar ? "Sudah terdaftar" : (a.nip ?? "NIP tidak tercatat")}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm">
          Peran
          <select value={role} onChange={(e) => setRole(e.target.value)} className={inputCls}>
            {PERAN_PENGGUNA.filter((p) => bolehAtur(p.id)).map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama}
              </option>
            ))}
          </select>
        </label>
        {perluIrban && (
          <label className="block text-sm">
            Wilayah
            <select
              value={irban}
              onChange={(e) => setIrban(e.target.value)}
              required
              className={inputCls}
            >
              <option value="">Pilih Irban</option>
              {IRBAN.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nama}
                </option>
              ))}
            </select>
          </label>
        )}
        {pengguna && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} />
            Akun boleh masuk ke e-Aurel
          </label>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <BButton type="button" variant="secondary" onClick={onClose}>
            Batal
          </BButton>
          <BButton type="submit" disabled={simpan.isPending || (!pengguna && !akun)}>
            {simpan.isPending ? "Menyimpan…" : "Simpan"}
          </BButton>
        </div>
      </form>
    </BModal>
  );
}
