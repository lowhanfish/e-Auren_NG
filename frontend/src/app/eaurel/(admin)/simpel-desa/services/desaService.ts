import { buatDataTahunan, TAHUN_INI } from "../../_tahunan/tahunan";
import { hitungRisiko, type DesaInput, type DesaItem } from "../types";

export const DESA_KOSONG: DesaInput = {
  tahun: TAHUN_INI,
  kecamatan: "",
  desa: "",
  pagu_dana_desa: 0,
  pagu_add: 0,
  realisasi: 0,
  spj_terlambat: false,
  temuan_berulang: false,
  tindak_lanjut_tertunggak: false,
  ada_pengaduan: false,
  aparatur_baru: false,
  irban_id: null,
  status_pengawasan: "Belum Dijadwalkan",
  catatan: null,
};

const lengkapi = (input: DesaInput, id: string): DesaItem => ({
  ...input,
  id,
  ...hitungRisiko(input),
});

const dataDesa = buatDataTahunan<DesaItem, DesaInput>(
  "/simpel-desa",
  [
    lengkapi(
      {
        ...DESA_KOSONG,
        kecamatan: "Andoolo",
        desa: "Desa Contoh A",
        pagu_dana_desa: 900_000_000,
        pagu_add: 500_000_000,
        realisasi: 700_000_000,
        spj_terlambat: true,
        temuan_berulang: true,
      },
      "contoh-a",
    ),
    lengkapi({ ...DESA_KOSONG, kecamatan: "Laeya", desa: "Desa Contoh B" }, "contoh-b"),
  ],
  lengkapi,
);

export const useDesaList = dataDesa.useDaftar;
export const useSimpanDesa = dataDesa.useSimpan;
export const useHapusDesa = dataDesa.useHapus;
