import { buatDataTahunan, TAHUN_INI } from "../_tahunan/tahunan";
import type { KebutuhanInput, KebutuhanItem } from "./types";

export const KEBUTUHAN_KOSONG: KebutuhanInput = {
  tahun: TAHUN_INI,
  kategori: "Personel",
  uraian: "",
  pkpt_id: null,
  jumlah: 1,
  satuan: "",
  harga_satuan: 0,
  prioritas: "Sedang",
  status: "Diusulkan",
  irban_id: null,
  catatan: null,
};

const lengkapi = (input: KebutuhanInput, id: string): KebutuhanItem => ({
  ...input,
  id,
  total: input.jumlah * input.harga_satuan,
});

const data = buatDataTahunan<KebutuhanItem, KebutuhanInput>(
  "/perencanaan-kebutuhan",
  [
    lengkapi(
      {
        ...KEBUTUHAN_KOSONG,
        kategori: "Pelatihan",
        uraian: "Contoh usulan pelatihan auditor",
        jumlah: 5,
        satuan: "orang",
        harga_satuan: 4_000_000,
      },
      "contoh-a",
    ),
  ],
  lengkapi,
);

export const useKebutuhanList = data.useDaftar;
export const useSimpanKebutuhan = data.useSimpan;
export const useHapusKebutuhan = data.useHapus;
