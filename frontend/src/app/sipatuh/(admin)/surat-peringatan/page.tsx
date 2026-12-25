"use client";

import { ErrorNotice, MockNotice, TableStateRow } from "@/components/items/DataNotice";
import { StatusBadge } from "@/components/items/UIPrimitives";
import { formatTanggalID } from "@/utilities/format";
import { SumberBadge, SumberKosong } from "../../../eaurel/(admin)/_ringkasan/components";
import { useSuratPeringatan } from "../_data/useSipatuh";

export default function SuratPeringatanPage() {
  const { data: result, isPending, error, refetch } = useSuratPeringatan();
  const sumber = result?.data;
  const items = sumber?.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Surat peringatan</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Dihitung sejak LHP diterima OPD: SP1 setelah 30 hari, SP2 setelah 45 hari, SP3 setelah 60
            hari.
          </p>
        </div>
        {sumber && <SumberBadge nama="SIPATUH" sumber={sumber} isMock={result.isMock} />}
      </div>

      <MockNotice show={result?.isMock} text="Data contoh. Backend tidak terjangkau." />
      <ErrorNotice error={error} onRetry={() => refetch()} />

      {sumber && !items ? (
        <div className="ea-card p-6">
          <SumberKosong pesan={sumber.pesan} />
        </div>
      ) : (
        <div className="ea-card overflow-x-auto p-4">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-line text-xs font-semibold text-muted">
                <th className="px-3 py-3">Nomor surat</th>
                <th className="px-3 py-3">OPD</th>
                <th className="px-3 py-3">LHP</th>
                <th className="px-3 py-3">Tingkat</th>
                <th className="px-3 py-3">Tanda tangan elektronik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {!error && (items?.length ?? 0) === 0 && (
                <TableStateRow
                  colSpan={5}
                  loading={isPending}
                  text="Belum ada surat peringatan tahun ini."
                />
              )}
              {items?.map((s) => (
                <tr key={s.id}>
                  <td className="px-3 py-3 font-medium tabular-nums">
                    {s.nomor_surat}
                    <span className="block font-normal text-muted">
                      {formatTanggalID(s.tanggal_surat)}
                    </span>
                  </td>
                  <td className="px-3 py-3">{s.nama_opd}</td>
                  <td className="px-3 py-3 tabular-nums">{s.nomor_lhp}</td>
                  <td className="px-3 py-3">
                    <StatusBadge label={s.tingkat} tone={s.tingkat === "SP3" ? "danger" : "warning"} />
                  </td>
                  <td className="px-3 py-3">
                    {s.ditandatangani_pada
                      ? `Ditandatangani ${formatTanggalID(s.ditandatangani_pada)}`
                      : "Menunggu"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
