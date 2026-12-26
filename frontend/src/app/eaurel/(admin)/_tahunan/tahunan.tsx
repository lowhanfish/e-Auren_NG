"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { inputCls } from "@/components/items/FormField";
import { fetchWithFallback } from "@/lib/api_fallback";

interface Baris {
  id: string;
  tahun: number;
}

/** Tambah, ubah, dan hapus untuk data yang dicatat per tahun (SIMPEL DESA dan Pencegahan). */
export function buatDataTahunan<Item extends Baris, Input extends { tahun: number }>(
  path: string,
  contoh: Item[],
  lengkapi: (input: Input, id: string) => Item,
) {
  let mock = contoh;

  const daftar = (tahun: number) =>
    fetchWithFallback<Item[]>(`${path}?tahun=${tahun}`, undefined, () =>
      mock.filter((m) => m.tahun === tahun),
    );

  const simpan = ({ id, input }: { id?: string; input: Input }) =>
    fetchWithFallback<Item>(
      id ? `${path}/${id}` : path,
      { method: id ? "PUT" : "POST", body: JSON.stringify(input) },
      () => {
        const item = lengkapi(input, id ?? `contoh-${Date.now()}`);
        mock = id ? mock.map((m) => (m.id === id ? item : m)) : [item, ...mock];
        return item;
      },
    );

  const hapus = (id: string) =>
    fetchWithFallback<unknown>(`${path}/${id}`, { method: "DELETE" }, () => {
      mock = mock.filter((m) => m.id !== id);
    });

  function useSetelah(pesan: string) {
    const qc = useQueryClient();
    return {
      onSuccess: ({ isMock }: { isMock: boolean }) => {
        qc.invalidateQueries({ queryKey: [path] });
        toast.success(isMock ? "Disimpan sementara (mode contoh)" : pesan);
      },
      onError: (err: Error) => toast.error(err.message),
    };
  }

  return {
    useDaftar: (tahun: number) =>
      useQuery({ queryKey: [path, tahun], queryFn: () => daftar(tahun) }),
    useSimpan: () => useMutation({ mutationFn: simpan, ...useSetelah("Data berhasil disimpan") }),
    useHapus: () => useMutation({ mutationFn: hapus, ...useSetelah("Data berhasil dihapus") }),
  };
}

export const TAHUN_INI = new Date().getFullYear();

export function PilihTahun({
  value,
  onChange,
}: {
  value: number;
  onChange: (tahun: number) => void;
}) {
  return (
    <select
      aria-label="Tahun"
      className={`${inputCls} !w-28`}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    >
      {[1, 0, -1, -2, -3].map((n) => (
        <option key={n}>{TAHUN_INI + n}</option>
      ))}
    </select>
  );
}
