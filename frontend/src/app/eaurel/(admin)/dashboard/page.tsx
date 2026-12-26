"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  CalendarClock,
  CircleCheck,
  ClipboardList,
  FileCheck2,
  Sparkles,
  Timer,
  Wallet,
} from "lucide-react";
import { Metric } from "@/components/items/Metric";
import { StatusTlhpDonut, SumberBadge, SumberKosong } from "../_ringkasan/components";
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

const namaBulan = (tahun: number, bulan: number) =>
  new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(tahun, bulan - 1, 1));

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
          <p className="ea-eyebrow">
            Dashboard Pengawasan Terpadu · {data.tahun}
          </p>
          <h1 className="mt-1 ea-judul">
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
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface px-4 text-xs font-semibold text-ink hover:border-brand hover:text-brand"
          >
            Kelola PKPT
          </Link>
          <Link
            href="/eaurel/audit-ai"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-accent-ink hover:brightness-105"
          >
            <Sparkles size={14} /> AI Audit
          </Link>
        </div>
)}
      </div>

      <MockNotice
        show={isMock}
        text="Data contoh. Backend tidak terjangkau, jadi semua angka di halaman ini bukan data sebenarnya."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="Kegiatan PKPT"
          icon={ClipboardList}
          value={formatNumber(pkpt.total)}
          sub={`${pkpt.per_jenis.length} jenis pengawasan tahun ${data.tahun}`}
        />
        <Metric
          label="Total Anggaran (DPA)"
          icon={Wallet}
          nada="kuning"
          value={formatShortRupiah(pkpt.anggaran)}
          sub={`Rata-rata realisasi ${formatNumber(pkpt.rata_realisasi)}%`}
        />
        <Metric
          label="Hari-Orang (HOK)"
          icon={CalendarClock}
          nada="merah"
          value={formatNumber(pkpt.hari_orang)}
          sub="Total seluruh kegiatan PKPT"
        />
        <Metric
          label="TLHP Tuntas (SIPATUH)"
          icon={CircleCheck}
          nada="hijau"
          value={
            sipatuh.data ? `${formatNumber(sipatuh.data.metrics.persentase_selesai)}%` : "–"
          }
          sub={
            sipatuh.data
              ? `${formatNumber(sipatuh.data.metrics.rekomendasi_selesai)} dari ${formatNumber(sipatuh.data.metrics.total_rekomendasi)} rekomendasi`
              : sipatuh.pesan
          }
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="ea-card p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="ea-eyebrow">
                Grafik 3D · Distribusi PKPT
              </p>
              <h2 className="mt-0.5 ea-bagian">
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
              <p className="ea-eyebrow">
                Grafik 3D · Integrasi SIPATUH
              </p>
              <h2 className="mt-0.5 ea-bagian">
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

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="ea-card p-6">
          <div className="mb-4">
            <p className="ea-eyebrow">
              Pelaksanaan PKPT {data.tahun}
            </p>
            <h2 className="mt-0.5 ea-bagian">
              Rata-rata Realisasi per Bulan
            </h2>
          </div>
          {data.tren_pkpt.length > 0 ? (
            <Chart3DArea
              points={data.tren_pkpt.map((t) => ({
                label: namaBulan(data.tahun, t.bulan),
                value: t.persen,
              }))}
            />
          ) : (
            <SumberKosong pesan="Tren mulai tampil setelah realisasi kegiatan PKPT dicatat." />
          )}
        </section>

        <section className="ea-card p-6">
          <div className="mb-4">
            <p className="ea-eyebrow">
              Pengawasan SPJ {data.tahun}
            </p>
            <h2 className="mt-0.5 ea-bagian">
              Realisasi terhadap Pagu SPJ per Bulan
            </h2>
          </div>
          {data.penyerapan_spj.length > 0 ? (
            <Chart3DArea
              points={data.penyerapan_spj.map((p) => ({
                label: namaBulan(data.tahun, Number(p.periode.slice(5, 7))),
                value: p.persen,
              }))}
            />
          ) : (
            <SumberKosong pesan={`Belum ada SPJ tahun ${data.tahun}.`} />
          )}
        </section>
      </div>

        <section className="ea-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="ea-eyebrow">
                Linimasa e-Aurel
              </p>
              <h2 className="mt-0.5 ea-bagian">Aktivitas Terbaru</h2>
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
                  <strong className="text-brand">{act.sumber === "Audit AI" ? "AI Audit" : act.sumber}</strong> · {formatTanggalID(act.waktu)}
                </p>
              </li>
            ))}
          </ul>
        </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="ea-bagian">Layanan SKBT</h2>
          <SumberBadge nama="Besti-Konsel" sumber={besti} isMock={isMock} />
        </div>
        {besti.data ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Permohonan" icon={FileCheck2} value={formatNumber(besti.data.total_permohonan)} />
            <Metric label="SKBT Terbit" icon={Award} nada="hijau" value={formatNumber(besti.data.surat_terbit)} />
            <Metric label="Entitas Terpantau" icon={Building2} nada="kuning" value={formatNumber(besti.data.entitas_terpantau)} />
            <Metric
              label="Rata-rata Proses"
              icon={Timer}
              nada="merah"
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
