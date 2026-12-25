"use client";

import { useState, type FormEvent } from "react";
import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";
import { formatNumber, formatTanggalID } from "@/utilities/format";
import { SumberBadge, SumberKosong } from "../../../eaurel/(admin)/_ringkasan/components";
import { LHP_PER_HALAMAN, useLhp } from "../_data/useSipatuh";

export default function SipatuhLhpPage() {
  const [page, setPage] = useState(1);
  const [ketik, setKetik] = useState("");
  const [cari, setCari] = useState("");
  const { data: result, isPending, error, refetch } = useLhp(page, cari);
  const sumber = result?.data;
  const daftar = sumber?.data;
  const halaman = Math.max(1, Math.ceil((daftar?.total ?? 0) / LHP_PER_HALAMAN));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setCari(ketik.trim());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Operasional Pengawasan</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Laporan hasil pemeriksaan</h1>
          <p className="mt-1 text-xs text-muted">
            LHP tahun berjalan. Penambahan dan perubahan dilakukan di aplikasi SIPATUH.
          </p>
        </div>
        {sumber && <SumberBadge nama="SIPATUH" sumber={sumber} isMock={result.isMock} />}
      </div>

      <MockNotice show={result?.isMock} text="Data contoh. Backend tidak terjangkau." />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      {sumber && !daftar ? (
        <div className="ea-card p-6">
          <SumberKosong pesan={sumber.pesan} />
        </div>
      ) : (
        <div className="ea-card p-4 sm:p-5">
          <form onSubmit={submit} className="mb-3 flex max-w-md gap-2">
            <input
              value={ketik}
              onChange={(e) => setKetik(e.target.value)}
              aria-label="Cari nomor LHP"
              placeholder="Cari nomor LHP"
              className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm"
            />
            <BButton type="submit" variant="secondary">
              Cari
            </BButton>
          </form>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
                  <th className="px-3 py-3.5">Nomor LHP</th>
                  <th className="px-3 py-3.5">OPD</th>
                  <th className="px-3 py-3.5">Jenis</th>
                  <th className="px-3 py-3.5">Diterima OPD</th>
                  <th className="px-3 py-3.5 text-right">Temuan</th>
                  <th className="px-3 py-3.5 text-right">Peringatan</th>
                  <th className="px-3 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {!error && (daftar?.items.length ?? 0) === 0 && (
                  <TableStateRow colSpan={7} loading={isPending} text="Tidak ada LHP." />
                )}
                {daftar?.items.map((l) => (
                  <tr key={l.id}>
                    <td className="px-3 py-3.5 font-bold font-mono">
                      {l.nomor_lhp}
                      <span className="block font-normal text-muted">
                        {formatTanggalID(l.tanggal_lhp)}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      {l.nama_opd}
                      <span className="block text-muted">{l.irban_nama}</span>
                    </td>
                    <td className="px-3 py-3.5">{l.jenis}</td>
                    <td className="px-3 py-3.5 font-mono">{formatTanggalID(l.tanggal_diterima)}</td>
                    <td className="px-3 py-3.5 text-right font-mono">{l.jumlah_temuan}</td>
                    <td className="px-3 py-3.5 text-right font-mono">
                      {l.jumlah_surat_peringatan}
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusBadge
                        label={l.selesai ? "Selesai" : "Terbuka"}
                        tone={l.selesai ? "success" : "warning"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {daftar && halaman > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted">
              <span>
                Halaman {page} dari {halaman}, {formatNumber(daftar.total)} LHP
              </span>
              <span className="flex gap-2">
                <BButton
                  size="sm"
                  variant="secondary"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Sebelumnya
                </BButton>
                <BButton
                  size="sm"
                  variant="secondary"
                  disabled={page >= halaman}
                  onClick={() => setPage(page + 1)}
                >
                  Berikutnya
                </BButton>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
