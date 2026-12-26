import { buatDataTahunan, TAHUN_INI } from "../../_tahunan/tahunan";
import type { KegiatanInput, KegiatanItem } from "../types";

export const KEGIATAN_KOSONG: KegiatanInput = {
  tahun: TAHUN_INI,
  program: "MCSP",
  kegiatan: "",
  opd_nama: null,
  penanggung_jawab: "",
  tenggat: null,
  status: "Direncanakan",
  capaian: 0,
  hasil: null,
  tautan_bukti: null,
  catatan: null,
};

const dataPencegahan = buatDataTahunan<KegiatanItem, KegiatanInput>(
  "/pencegahan",
  [
    {
      ...KEGIATAN_KOSONG,
      id: "contoh-1",
      kegiatan: "Contoh kegiatan pencegahan",
      penanggung_jawab: "Tim contoh",
      status: "Berjalan",
      capaian: 40,
    },
  ],
  (input, id) => ({ ...input, id, capaian: input.status === "Selesai" ? 100 : input.capaian }),
);

export const useKegiatanList = dataPencegahan.useDaftar;
export const useSimpanKegiatan = dataPencegahan.useSimpan;
export const useHapusKegiatan = dataPencegahan.useHapus;
