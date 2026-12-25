"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useDashboard } from "./hooks/useDashboard";
import { KpiMetricCard } from "./components/KpiMetricCard";
import { Chart3DBar } from "@/components/charts/Chart3DBar";
import { Chart3DDonut } from "@/components/charts/Chart3DDonut";
import { Chart3DArea } from "@/components/charts/Chart3DArea";
import { StatusBadge } from "@/components/items/UIPrimitives";
import { formatNumber, formatShortRupiah } from "@/utilities/format";
import { useAuthStore } from "@/store/useAuthStore";

export default function EAurelDashboardPage() {
  const { data } = useDashboard();
  const user = useAuthStore((s) => s.user);

  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-[20px] border border-line bg-surface" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
            Dashboard Pengawasan Terpadu · 2026
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
            Selamat datang, {user?.fullName ?? "Administrator"}
          </h1>
          <p className="mt-1 text-xs text-muted">
            Ringkasan real-time PKPT (e-Aurel), tindak lanjut LHP (read-only dari SIPATUH), dan
            hasil Audit Awal Gemini AI.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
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
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiMetricCard
          label="Kegiatan PKPT"
          value={String(data.totalPkpt)}
          sub="Kepbup No. 700.1/549/2026"
          icon={ClipboardList}
          trend="6 jenis pengawasan aktif"
        />
        <KpiMetricCard
          label="Total Anggaran (DPA)"
          value={formatShortRupiah(data.totalAnggaran)}
          sub="Alokasi pengawasan tahun 2026"
          icon={Wallet}
          trend={`Rata-rata realisasi ${data.rataRealisasi}%`}
        />
        <KpiMetricCard
          label="Hari-Orang (HOK)"
          value={formatNumber(data.totalHariOrang)}
          sub="Distribusi 5 Irban & Irves"
          icon={CalendarClock}
          trend="5.884 HOK terjadwal"
        />
        <KpiMetricCard
          label="TLHP Tuntas (SIPATUH)"
          value={`${data.tlhpSelesaiPct}%`}
          sub="Read-only API dari SIPATUH"
          icon={CheckCircle2}
          trend={`${data.draftAiCount} draft analisis AI menunggu reviu`}
        />
      </div>

      {/* 3D Charts Row */}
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
            <StatusBadge label="2026" />
          </div>
          <Chart3DBar data={data.pkptPerJenis} unit=" keg" />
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
            <StatusBadge label="Read-Only" tone="info" />
          </div>
          <Chart3DDonut
            slices={data.tlhpStatus}
            centerValue={`${data.tlhpSelesaiPct}%`}
            centerLabel="Tuntas"
          />
        </section>
      </div>

      {/* Trend + Integrated Activity Feed */}
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="ea-card p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-brand">
                Tren Realisasi 2026
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold tracking-tight">
                Progres Kumulatif Pengawasan Semester I
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
              <Activity size={14} /> +15% vs Apr
            </span>
          </div>
          <Chart3DArea points={data.trenPenyerapan} />
        </section>

        <section className="ea-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-brand">
                Linimasa Lintas Aplikasi
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold tracking-tight">Aktivitas Terbaru</h2>
            </div>
            <Link
              href="/eaurel/analisis-temuan"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
            >
              Detail <ArrowRight size={13} />
            </Link>
          </div>
          <ul className="space-y-3">
            {data.aktivitasTerbaru.map((act) => (
              <li
                key={act.id}
                className="rounded-xl border border-line bg-canvas/70 p-3.5 transition-colors hover:border-brand/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold leading-relaxed text-ink">{act.judul}</p>
                  <StatusBadge
                    label={act.status}
                    tone={
                      act.status === "Selesai"
                        ? "success"
                        : act.status === "Draft AI"
                          ? "info"
                          : act.status === "Terlambat"
                            ? "danger"
                            : "warning"
                    }
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted">
                  <strong className="text-brand">{act.sumber}</strong> · {act.waktu}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
