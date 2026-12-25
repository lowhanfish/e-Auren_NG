"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { PortalFooter, PortalHeader } from "@/components/portal/PortalHeader";
import { CekSkbt } from "@/components/skbt/CekSkbt";
import { fetchPublic } from "@/lib/api";
import { formatNumber } from "@/utilities/format";
import type { BestiStats } from "../../eaurel/(admin)/_ringkasan/types";

const APPS = [
  {
    nama: "e-Aurel",
    untuk: "Auditor dan pimpinan",
    isi: "Rencana pengawasan tahunan, surat tugas, pengawasan SPJ, dan audit awal.",
    href: "/eaurel/dashboard",
  },
  {
    nama: "SIPATUH",
    untuk: "Auditor dan pimpinan",
    isi: "Laporan hasil pemeriksaan, temuan, tindak lanjut OPD, dan surat peringatan.",
    href: "/sipatuh/dashboard",
  },
  {
    nama: "Besti-Konsel",
    untuk: "ASN, kepala desa, dan perangkat desa",
    isi: "Permohonan Surat Keterangan Bebas Temuan.",
    href: "/besti-konsel/pengajuan",
  },
];

const ALUR = [
  { tahap: "Rencana", isi: "Kegiatan setahun disusun dalam PKPT menurut risiko.", app: "e-Aurel" },
  { tahap: "Penugasan", isi: "Tim turun dengan surat tugas dan jadwal.", app: "e-Aurel" },
  { tahap: "Hasil", isi: "LHP memuat temuan dan rekomendasi untuk OPD.", app: "SIPATUH" },
  { tahap: "Tindak lanjut", isi: "OPD menyelesaikan, auditor memverifikasi.", app: "SIPATUH" },
  { tahap: "Keterangan", isi: "Catatan temuan diperiksa saat SKBT diajukan.", app: "Besti-Konsel" },
];

const PIMPINAN = [
  {
    jabatan: "Bupati Konawe Selatan",
    nama: "Irham Kalenggo, S.Sos., M.Si.",
    foto: "/images/bupati_white.png",
  },
  {
    jabatan: "Wakil Bupati Konawe Selatan",
    nama: "H. Wahyu Ade Pratama Imran, S.H.",
    foto: "/images/wakil_bupati_white.png",
  },
  { jabatan: "Inspektur Daerah", nama: "", foto: "/images/inspektur.jpg" },
];

function AngkaLayanan() {
  const { data } = useQuery({
    queryKey: ["publik-skbt-statistik"],
    retry: false,
    queryFn: () => fetchPublic<{ data: BestiStats | null }>("/publik/skbt/statistik"),
  });
  const s = data?.success ? data.data.data : null;
  // Tanpa data sebenarnya, bagian ini tidak ditampilkan sama sekali
  if (!s) return null;
  return (
    <p className="mt-1 text-sm text-muted">
      {formatNumber(s.surat_terbit)} surat terbit dari {formatNumber(s.total_permohonan)} permohonan
    </p>
  );
}

export function LandingPortalClient() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PortalHeader />

      <main>
        <section className="bg-sidebar text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:py-20">
            <div>
              <h1 className="max-w-xl text-balance text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
                Pengawasan daerah dalam satu portal
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/80">
                Tempat Inspektorat merencanakan pemeriksaan, memantau tindak lanjut OPD, dan melayani
                surat bebas temuan.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href="/besti-konsel/register"
                  className="inline-flex h-11 items-center rounded-xl bg-mark px-5 text-sm font-semibold text-[#1c1605] hover:brightness-105"
                >
                  Daftar pemohon SKBT
                </Link>
                <a href="#aplikasi" className="text-sm font-medium underline underline-offset-4">
                  Lihat semua aplikasi
                </a>
              </div>
            </div>
            <div className="rounded-2xl bg-surface p-5 text-ink sm:p-6">
              <h2 className="text-lg font-semibold">Cek keaslian SKBT</h2>
              <p className="mb-5 mt-1 text-sm text-muted">
                Untuk instansi atau siapa pun yang menerima surat ini.
              </p>
              <CekSkbt />
            </div>
          </div>
        </section>

        <section id="aplikasi" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Aplikasi</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {APPS.map((a) => (
              <li key={a.nama}>
                <Link
                  href={a.href}
                  className="group grid items-center gap-x-8 gap-y-1 py-6 md:grid-cols-[12rem_1fr_14rem_1.5rem]"
                >
                  <span className="text-xl font-semibold group-hover:text-brand">{a.nama}</span>
                  <span>
                    {a.isi}
                    {a.nama === "Besti-Konsel" && <AngkaLayanan />}
                  </span>
                  <span className="text-sm text-muted">{a.untuk}</span>
                  <ArrowRight size={18} className="hidden text-muted group-hover:text-brand md:block" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y border-line bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="text-2xl font-semibold tracking-tight">Alur pengawasan</h2>
            <p className="mt-2 max-w-2xl text-muted">
              Setiap tahap dikerjakan di satu aplikasi, dari rencana sampai surat keterangan.
            </p>
            <ol className="mt-8 grid gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
              {ALUR.map((t) => (
                <li key={t.tahap} className="border-t-2 border-brand pr-6 pt-4">
                  <h3 className="font-semibold">{t.tahap}</h3>
                  <p className="mt-1 text-sm text-muted">{t.isi}</p>
                  <p className="mt-3 text-sm font-medium text-brand">{t.app}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Pimpinan</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {PIMPINAN.map((p) => (
              <li key={p.jabatan}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-white">
                  <Image
                    src={p.foto}
                    alt={p.nama || p.jabatan}
                    fill
                    sizes="(min-width: 640px) 33vw, 100vw"
                    className="object-contain object-bottom"
                  />
                </div>
                <p className="mt-3 font-semibold">{p.nama || p.jabatan}</p>
                {p.nama && <p className="text-sm text-muted">{p.jabatan}</p>}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <PortalFooter />
    </div>
  );
}
