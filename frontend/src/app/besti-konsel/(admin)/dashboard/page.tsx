"use client";

import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import {
  angkaBesti,
  DeretAngka,
  SumberBadge,
  SumberKosong,
} from "../../../eaurel/(admin)/_ringkasan/components";
import { useDashboard } from "../../../eaurel/(admin)/_ringkasan/useRingkasan";

export default function BestiDashboardPage() {
  const { data: result, isPending, error, refetch } = useDashboard();
  const sumber = result?.data.besti;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Layanan surat bebas temuan</h1>
          <p className="mt-1 text-sm text-muted">Angka sejak layanan dibuka.</p>
        </div>
        {sumber && <SumberBadge nama="Besti-Konsel" sumber={sumber} isMock={result.isMock} />}
      </div>
      <MockNotice show={result?.isMock} text="Data contoh. Backend tidak terjangkau." />
      <ErrorNotice error={error} onRetry={() => refetch()} />
      {isPending && <p className="text-sm text-muted">Memuat data…</p>}
      {sumber &&
        (sumber.data ? (
          <DeretAngka items={angkaBesti(sumber.data)} />
        ) : (
          <div className="ea-card p-6">
            <SumberKosong pesan={sumber.pesan} />
          </div>
        ))}
    </div>
  );
}
