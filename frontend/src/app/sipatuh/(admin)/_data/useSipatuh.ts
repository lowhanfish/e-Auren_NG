"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchWithFallback } from "@/lib/api_fallback";
import type { Sumber } from "../../../eaurel/(admin)/_ringkasan/types";

export interface LhpItem {
  id: string;
  nomor_lhp: string;
  tanggal_lhp: string;
  tanggal_diterima: string;
  nama_opd: string;
  irban_nama: string;
  jenis: string;
  jumlah_temuan: number;
  jumlah_surat_peringatan: number;
  selesai: boolean;
}

export interface SuratPeringatanItem {
  id: string;
  nomor_surat: string;
  tingkat: string;
  tanggal_surat: string;
  nama_opd: string;
  nomor_lhp: string;
  ditandatangani_pada: string | null;
}

export const LHP_PER_HALAMAN = 20;

const contoh = <T>(data: T): Sumber<T> => ({
  status: "terhubung",
  pesan: "Data contoh, bukan hasil integrasi.",
  data,
});

const MOCK_LHP: LhpItem[] = [
  {
    id: "contoh-1",
    nomor_lhp: "Contoh 04/LHP/2026",
    tanggal_lhp: "2026-05-20",
    tanggal_diterima: "2026-05-25",
    nama_opd: "Contoh OPD A",
    irban_nama: "Inspektur Pembantu Wilayah I",
    jenis: "Audit Kinerja",
    jumlah_temuan: 4,
    jumlah_surat_peringatan: 1,
    selesai: false,
  },
  {
    id: "contoh-2",
    nomor_lhp: "Contoh 01/LHP/2026",
    tanggal_lhp: "2026-02-11",
    tanggal_diterima: "2026-02-16",
    nama_opd: "Contoh OPD B",
    irban_nama: "Inspektur Pembantu Wilayah II",
    jenis: "Audit Ketaatan",
    jumlah_temuan: 2,
    jumlah_surat_peringatan: 0,
    selesai: true,
  },
];

export function useLhp(page: number, search: string) {
  return useQuery({
    queryKey: ["sipatuh-lhp", page, search],
    placeholderData: keepPreviousData,
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(page), limit: String(LHP_PER_HALAMAN) });
      if (search) qs.set("search", search);
      return fetchWithFallback<Sumber<{ total: number; items: LhpItem[] }>>(
        `/sipatuh/lhp?${qs}`,
        undefined,
        () => {
          const items = MOCK_LHP.filter((l) =>
            l.nomor_lhp.toLowerCase().includes(search.toLowerCase()),
          );
          return contoh({ total: items.length, items });
        },
      );
    },
  });
}

export function useSuratPeringatan() {
  return useQuery({
    queryKey: ["sipatuh-surat-peringatan"],
    queryFn: () =>
      fetchWithFallback<Sumber<SuratPeringatanItem[]>>("/sipatuh/surat-peringatan", undefined, () =>
        contoh([
          {
            id: "contoh-1",
            nomor_surat: "Contoh 700/SP1-014/2026",
            tingkat: "SP1",
            tanggal_surat: "2026-06-26",
            nama_opd: "Contoh OPD A",
            nomor_lhp: "Contoh 04/LHP/2026",
            ditandatangani_pada: null,
          },
        ]),
      ),
  });
}
