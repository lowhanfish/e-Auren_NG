"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Sparkles,
  Wallet,
} from "lucide-react";
import { KpiMetricCard } from "./components/KpiMetricCard";
import { Metric, StatusTlhpDonut, SumberBadge, SumberKosong } from "../_ringkasan/components";
import { useDashboard } from "../_ringkasan/useRingkasan";
import { Chart3DBar } from "@/components/charts/Chart3DBar";
import { Chart3DArea } from "@/components/charts/Chart3DArea";
import { ErrorNotice, MockNotice } from "@/components/items/DataNotice";
import { StatusBadge } from "@/components/items/UIPrimitives";
import { formatNumber, formatShortRupiah, formatTanggalID } from "@/utilities/format";
import { useAuthStore } from "@/store/useAuthStore";

const TONE: Record<string, "success" | "info" | "danger" | "warning"> = {
  Selesai: "success",
  DITERIMA_AUDITOR: "success",
  DRAFT_AI: "info",
  Berjalan: "info",
  Dibatalkan: "danger",
  DITOLAK_AUDITOR: "danger",
  PERLU_KLARIFIKASI: "warning",
};

export default function EAurelDashboardPage() {
  const { data: result, error, refetch } = useDashboard();
  const user = useAuthStore((s) => s.user);

  if (error) return <ErrorNotice error={error} onRetry={() => refetch()} />;
  if (!result) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-[20px] border border-line bg-surface" />
        ))}
      </div>
    );
  }

  const { data, isMock } = result;
  const { pkpt, sipatuh, besti } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
            Dashboard Pengawasan Terpadu · {data.tahun}
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
            Selamat datang, {user?.fullName ?? "Administrator"}
          </h1>
          <p className="mt-1 text-xs text-muted">
            Ringkasan PKPT dan SPJ (e-Aurel), tindak lanjut LHP (read-only dari SIPATUH), dan
            layanan SKBT (read-only dari Besti-Konsel).
          </p>
        </div>

{user?.role !== "BUPATI" && (        <div className="flex flex-wrap gap-2">
          <Link
            href="/eaurel/pkpt"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface px-4 text-xs font-bold text-ink hover:border-brand hover:text-brand"
          >
            Kelola PKPT
          </Link>
          <Link
            href="/eaurel/audit-ai"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-bold text-accent-ink hover:brightness-105"
          >
            <Sparkles size={14} /> Audit Awal Gemini
          </Link>
        </div>
)}
      </div>

      <MockNotice
        show={isMock}
        text="Data contoh. Backend tidak terjangkau, jadi semua angka di halaman ini bukan data sebenarnya."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiMetricCard
          label="Kegiatan PKPT"
          value={formatNumber(pkpt.total)}
          sub={`Tahun ${data.tahun}`}
          icon={ClipboardList}
          trend={`${pkpt.per_jenis.length} jenis pengawasan`}
        />
        <KpiMetricCard
          label="Total Anggaran (DPA)"
          value={formatShortRupiah(pkpt.anggaran)}
          sub={`Alokasi pengawasan tahun ${data.tahun}`}
          icon={Wallet}
          trend={`Rata-rata realisasi ${formatNumber(pkpt.rata_realisasi)}%`}
        />
        <KpiMetricCard
          label="Hari-Orang (HOK)"
          value={formatNumber(pkpt.hari_orang)}
          sub="Total seluruh kegiatan PKPT"
          icon={CalendarClock}
        />
        <KpiMetricCard
          label="TLHP Tuntas (SIPATUH)"
          value={
            sipatuh.data ? `${formatNumber(sipatuh.data.metrics.persentase_selesai)}%` : "–"
          }
          sub={
            sipatuh.data
              ? `${formatNumber(sipatuh.data.metrics.rekomendasi_selesai)} dari ${formatNumber(sipatuh.data.metrics.total_rekomendasi)} rekomendasi`
              : sipatuh.pesan
          }
          icon={CheckCircle2}
          trend={`${formatNumber(data.draft_ai)} draft analisis AI menunggu reviu`}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="ea-card p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-brand">
                Grafik 3D · Distribusi PKPT
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold tracking-tight">
                Sebaran Kegiatan Berdasarkan Jenis Pengawasan
              </h2>
            </div>
            <StatusBadge label={String(data.tahun)} />
          </div>
          {pkpt.per_jenis.length > 0 ? (
            <Chart3DBar
              data={pkpt.per_jenis.map((j) => ({
                label: j.label.replace(/ ?Audit ?/, ""),
                value: j.jumlah,
                sublabel: j.label,
              }))}
              unit=" keg"
            />
          ) : (
            <SumberKosong pesan={`Belum ada kegiatan PKPT tahun ${data.tahun}.`} />
          )}
        </section>

        <section className="ea-card p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-brand">
                Grafik 3D · Integrasi SIPATUH
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold tracking-tight">
                Status Tindak Lanjut Rekomendasi
              </h2>
            </div>
            <SumberBadge nama="SIPATUH" sumber={sipatuh} isMock={isMock} />
          </div>
          {sipatuh.data ? (
            <StatusTlhpDonut data={sipatuh.data} />
          ) : (
            <SumberKosong pesan={sipatuh.pesan} />
          )}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="ea-card p-6">
          <div className="mb-4">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-brand">
              Pengawasan SPJ {data.tahun}
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold tracking-tight">
              Realisasi terhadap Pagu SPJ per Bulan
            </h2>
          </div>
          {data.penyerapan_spj.length > 0 ? (
            <Chart3DArea
              points={data.penyerapan_spj.map((p) => ({
                label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(
                  new Date(data.tahun, Number(p.periode.slice(5, 7)) - 1, 1),
                ),
                value: p.persen,
              }))}
            />
          ) : (
            <SumberKosong pesan={`Belum ada SPJ tahun ${data.tahun}.`} />
          )}
        </section>

        <section className="ea-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-brand">
                Linimasa e-Aurel
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold tracking-tight">Aktivitas Terbaru</h2>
            </div>
{user?.role !== "BUPATI" && (            <Link
              href="/eaurel/agenda-st"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
            >
              Detail <ArrowRight size={13} />
            </Link>)}
          </div>
          {data.aktivitas.length === 0 && <SumberKosong pesan="Belum ada aktivitas." />}
          <ul className="space-y-3">
            {data.aktivitas.map((act) => (
              <li
                key={act.id}
                className="rounded-xl border border-line bg-canvas/70 p-3.5 transition-colors hover:border-brand/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold leading-relaxed text-ink">{act.judul}</p>
                  <StatusBadge
                    label={act.status.replaceAll("_", " ")}
                    tone={TONE[act.status] ?? "neutral"}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted">
                  <strong className="text-brand">{act.sumber}</strong> · {formatTanggalID(act.waktu)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold tracking-tight">Layanan SKBT</h2>
          <SumberBadge nama="Besti-Konsel" sumber={besti} isMock={isMock} />
        </div>
        {besti.data ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Permohonan" value={formatNumber(besti.data.total_permohonan)} />
            <Metric label="SKBT Terbit" value={formatNumber(besti.data.surat_terbit)} />
            <Metric label="Entitas Terpantau" value={formatNumber(besti.data.entitas_terpantau)} />
            <Metric
              label="Rata-rata Proses"
              value={
                besti.data.rata_rata_sla_jam === null
                  ? "–"
                  : `${formatNumber(besti.data.rata_rata_sla_jam)} jam`
              }
              sub="Sepanjang waktu, tidak dibatasi tahun"
            />
          </div>
        ) : (
          <div className="ea-card p-4">
            <SumberKosong pesan={besti.pesan} />
          </div>
        )}
      </section>
    </div>
  );
}
