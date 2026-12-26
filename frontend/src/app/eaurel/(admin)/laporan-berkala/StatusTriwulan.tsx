"use client";

import { useState } from "react";
import { BButton, BModal, StatusBadge } from "@/components/items/UIPrimitives";
import { useAuthStore } from "@/store/useAuthStore";
import { formatTanggalID } from "@/utilities/format";
import type { StatusLaporan, TriwulanItem } from "../_ringkasan/types";
import { useUbahStatusLaporan } from "../_ringkasan/useRingkasan";

const TONE = { Draf: "neutral", "Siap Kirim": "warning", Disampaikan: "success" } as const;

const LANGKAH: Record<StatusLaporan, { label: string; status: StatusLaporan }[]> = {
  Draf: [{ label: "Siap Kirim", status: "Siap Kirim" }],
  "Siap Kirim": [
    { label: "Kembali ke Draf", status: "Draf" },
    { label: "Sampaikan", status: "Disampaikan" },
  ],
  Disampaikan: [{ label: "Buka Kembali", status: "Draf" }],
};

/** Menyampaikan mengunci angkanya, dan membuka kembali menghapusnya; keduanya minta konfirmasi. */
const KONFIRMASI = {
  Disampaikan:
    "Angka triwulan ini akan dikunci sesuai keadaan sekarang, supaya laporan yang diterima Bupati tidak berubah.",
  Draf: "Angka yang sudah disampaikan akan diganti dengan data terbaru, dan laporan perlu disampaikan ulang.",
};

export function StatusTriwulan({ item, tahun }: { item: TriwulanItem; tahun: number }) {
  const bisaUbah = useAuthStore((s) => s.user?.role === "SUPER_ADMIN" && s.status === "masuk");
  const ubah = useUbahStatusLaporan(tahun);
  const [tujuan, setTujuan] = useState<"Disampaikan" | "Draf" | null>(null);
  const belumMulai = new Date(tahun, item.triwulan * 3 - 3, 1) > new Date();

  const pilih = (status: StatusLaporan) => {
    if (status === "Disampaikan" || (status === "Draf" && item.status === "Disampaikan")) {
      setTujuan(status);
    } else {
      ubah.mutate({ triwulan: item.triwulan, status });
    }
  };

  return (
    <td>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge label={item.status} tone={TONE[item.status]} />
        {bisaUbah &&
          !belumMulai &&
          LANGKAH[item.status].map((l) => (
            <BButton
              key={l.status}
              size="sm"
              variant={l.status === "Draf" ? "ghost" : "secondary"}
              disabled={ubah.isPending}
              onClick={() => pilih(l.status)}
            >
              {l.label}
            </BButton>
          ))}
      </div>
      {item.disampaikan_pada && (
        <p className="mt-1 text-[11px] text-muted">
          {formatTanggalID(item.disampaikan_pada)} oleh {item.disampaikan_oleh}
        </p>
      )}
      {item.berubah && (
        <p className="mt-1 text-[11px] text-muted">
          Ada data baru sejak disampaikan. Angka di baris ini tetap seperti yang disampaikan.
        </p>
      )}

      <BModal
        open={tujuan !== null}
        onClose={() => setTujuan(null)}
        title={tujuan === "Disampaikan" ? "Sampaikan laporan?" : "Buka kembali laporan?"}
        subtitle={`Triwulan ${item.triwulan} tahun ${tahun}`}
        maxWidth="max-w-md"
      >
        <p className="text-xs leading-relaxed text-ink">{tujuan && KONFIRMASI[tujuan]}</p>
        <div className="mt-5 flex justify-end gap-2">
          <BButton variant="secondary" onClick={() => setTujuan(null)}>
            Batal
          </BButton>
          <BButton
            disabled={ubah.isPending}
            onClick={() => {
              if (!tujuan) return;
              ubah.mutate(
                { triwulan: item.triwulan, status: tujuan },
                { onSettled: () => setTujuan(null) },
              );
            }}
          >
            {tujuan === "Disampaikan" ? "Ya, Sampaikan" : "Ya, Buka Kembali"}
          </BButton>
        </div>
      </BModal>
    </td>
  );
}
