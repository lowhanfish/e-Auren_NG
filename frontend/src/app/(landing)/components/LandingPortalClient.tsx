"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { HeroThreeCanvas } from "./HeroThreeCanvas";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";
import { BButton, BModal } from "@/components/items/UIPrimitives";

const LEADERS = [
  {
    role: "Bupati",
    name: "Irham Kalenggo, S.Sos., M.Si.",
    period: "Konawe Selatan · 2025–2030",
    photo: "/images/bupati_white.png",
    quote:
      "“Mewujudkan pemerintahan Kabupaten Konawe Selatan yang bersih, transparan, dan berintegritas melalui transformasi pengawasan digital.”",
  },
  {
    role: "Wakil Bupati",
    name: "H. Wahyu Ade Pratama Imran, S.H.",
    period: "Konawe Selatan · 2025–2030",
    photo: "/images/wakil_bupati_white.png",
    quote:
      "“Sinergi antara perencanaan, pengawasan preventif, dan pelayanan publik yang cepat menjadi kunci kepercayaan masyarakat kepada pemerintah daerah.”",
  },
  {
    role: "Inspektur Daerah",
    name: "Inspektur Daerah Kab. Konawe Selatan",
    period: "Pimpinan APIP · Inspektorat",
    photo: "/images/inspektur.jpg",
    quote:
      "“Pengawasan yang responsif dan satu sumber data untuk tata kelola pemerintahan yang semakin baik.”",
  },
];

const APPS = [
  {
    id: "eaurel",
    category: "internal" as const,
    tag: "Internal APIP · e-Audit",
    title: "e-Aurel",
    desc: "PKPT berbasis risiko, Agenda & Surat Tugas, Pengawasan Bulanan SPJ, Audit Awal Gemini AI, SIMPEL DESA, dan pencegahan.",
    href: "/eaurel/dashboard",
    cta: "Buka e-Aurel",
    icon: ClipboardCheck,
  },
  {
    id: "sipatuh",
    category: "internal" as const,
    tag: "Internal & Pimpinan · TLHP",
    title: "SIPATUH",
    desc: "Sumber data utama LHP, Temuan, Rekomendasi, linimasa tindak lanjut, verifikasi manual 5 Irban, SP1–SP3, dan TTE BSrE.",
    href: "/sipatuh/dashboard",
    cta: "Buka SIPATUH",
    icon: ShieldCheck,
  },
  {
    id: "besti",
    category: "publik" as const,
    tag: "ASN & Non-ASN · SKBT",
    title: "Besti-Konsel",
    desc: "Layanan Surat Keterangan Bebas Temuan elektronik yang menarik status temuan Inspektorat dari SIPATUH + cek QR.",
    href: "/besti-konsel/pengajuan",
    cta: "Ajukan / Cek SKBT",
    icon: FileCheck2,
  },
];

const QUICK_SERVICES = [
  { num: "01", title: "JDIH Pengawasan", desc: "Perbup, Permendagri & SAIPI", href: "/eaurel/jdih" },
  { num: "02", title: "Gratifikasi (UPG)", desc: "Unit Pengendalian Gratifikasi", href: "/eaurel/pencegahan" },
  { num: "03", title: "Konsultasi OPD", desc: "Tanya jawab tata kelola", href: "/eaurel/pencegahan" },
  { num: "04", title: "Verifikasi QR", desc: "Cek keaslian SKBT & SP TTE", href: "/besti-konsel/verifikasi" },
];

export function LandingPortalClient() {
  const [spot, setSpot] = useState(0);
  const [filter, setFilter] = useState<"all" | "internal" | "publik">("all");
  const [qrOpen, setQrOpen] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [qrVerified, setQrVerified] = useState(false);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const id = setInterval(() => setSpot((prev) => (prev + 1) % LEADERS.length), 5500);
    return () => clearInterval(id);
  }, []);

  const visibleApps = APPS.filter((a) => filter === "all" || a.category === filter);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Header */}
      <header
        className="sticky top-0 z-40 border-b border-line backdrop-blur-xl"
        style={{ background: "var(--header-bg)" }}
      >
        <div className="mx-auto flex min-h-[76px] max-w-[1220px] items-center justify-between gap-5 px-5 sm:px-7">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 shrink-0 items-center gap-2 rounded-2xl border border-black/10 bg-white px-2.5 shadow-sm">
              <Image
                src="/images/konawe-selatan.png"
                alt="Lambang Konawe Selatan"
                width={26}
                height={30}
                className="h-7 w-auto object-contain"
                priority
              />
              <span className="h-5 w-px bg-slate-200" />
              <Image
                src="/images/inspektorat.png"
                alt="Logo Inspektorat"
                width={26}
                height={30}
                className="h-7 w-auto object-contain"
                priority
              />
            </span>
            <span className="min-w-0">
              <span className="block text-lg font-black leading-none tracking-[-0.04em] text-ink">
                e-<span className="text-brand">Aurel</span>
              </span>
              <span className="hidden truncate text-[11px] font-medium text-muted sm:block">
                Inspektorat Daerah Kab. Konawe Selatan
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-[13px] font-semibold text-muted md:flex">
            <a href="#beranda" className="hover:text-brand transition-colors">Beranda</a>
            <a href="#pimpinan" className="hover:text-brand transition-colors">Pimpinan</a>
            <a href="#aplikasi" className="hover:text-brand transition-colors">Ekosistem</a>
            <a href="#layanan" className="hover:text-brand transition-colors">Layanan</a>
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <ThemeSettingsButton />
            <BButton variant="secondary" onClick={() => setQrOpen(true)}>
              Cek QR
            </BButton>
            <Link href="/login">
              <BButton variant="primary">Masuk SSO</BButton>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Three.js + Sculptural 3D Typography + 3D Document Stack */}
      <section
        id="beranda"
        className="ea-hero"
        onMouseMove={(e) => {
          const el = titleRef.current;
          if (!el) return;
          const rx = (e.clientY / window.innerHeight - 0.5) * -10;
          const ry = (e.clientX / window.innerWidth - 0.5) * 12;
          el.style.setProperty("--t3d-x", `${rx.toFixed(2)}deg`);
          el.style.setProperty("--t3d-y", `${ry.toFixed(2)}deg`);
        }}
        onMouseLeave={() => {
          const el = titleRef.current;
          if (!el) return;
          el.style.setProperty("--t3d-x", "3deg");
          el.style.setProperty("--t3d-y", "-3deg");
        }}
      >
        <HeroThreeCanvas />
        <div className="relative z-10 mx-auto grid max-w-[1220px] items-center gap-12 px-5 py-14 sm:px-7 lg:grid-cols-[1.08fr_0.92fr] lg:py-16">
          <div>
            <div
              className="mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand"
              style={{ background: "var(--pill-bg)", borderColor: "var(--pill-border)" }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              e-Aurel / Pengawasan Terintegrasi
            </div>

            <div className="ea-hero-title-wrap mb-7">
              <h1 ref={titleRef} className="ea-hero-h1">
                <span className="ea-h3d-line">
                  <span className="ea-h3d-num hidden sm:inline-block">01</span>
                  <span className="ea-w-plan">Rencanakan.</span>
                </span>
                <span className="ea-h3d-line ml-4 sm:ml-14">
                  <span className="hidden h-0.5 w-10 -translate-y-1.5 rounded-full bg-brand/60 sm:inline-block" />
                  <span className="ea-w-watch">Awasi.</span>
                  <span className="ea-h3d-num hidden sm:inline-block">02</span>
                </span>
                <span className="ea-h3d-line ml-1 sm:ml-4">
                  <span className="ea-w-done">Tuntaskan.</span>
                  <Sparkles size={22} className="mt-1 shrink-0 text-brand" />
                </span>
              </h1>
            </div>

            <p className="mb-7 max-w-lg text-[15px] font-medium leading-7 text-muted">
              Portal satu pintu Inspektorat Daerah Kabupaten Konawe Selatan yang menyatukan{" "}
              <strong className="text-ink">e-Audit &amp; Pencegahan</strong>, pemantauan LHP pada{" "}
              <strong className="text-ink">SIPATUH</strong>, serta layanan bebas temuan{" "}
              <strong className="text-ink">Besti-Konsel</strong> dengan satu login EGOV.
            </p>

            <div className="mb-6 flex flex-wrap gap-2.5">
              <Link href="/eaurel/dashboard">
                <BButton variant="primary">
                  Buka Dashboard <ArrowRight size={15} />
                </BButton>
              </Link>
              <BButton variant="secondary" onClick={() => setQrOpen(true)}>
                Verifikasi Surat QR
              </BButton>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-ink/85">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-brand" /> Data terpusat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-brand" /> SSO EGOV &amp; SIMPEG
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-brand" /> TTE BSrE
              </span>
            </div>
          </div>

          {/* 3D Oversight Document Stack */}
          <div className="relative mx-auto h-[380px] w-full max-w-[440px]" style={{ perspective: 1100 }}>
            <div className="ea-scene-world relative h-full w-full">
              <div className="ea-doc-back absolute left-[10%] top-8 h-[310px] w-[74%] rounded-2xl shadow-xl" />
              <div className="ea-doc-mid absolute left-[10%] top-8 h-[310px] w-[74%] rounded-2xl" />
              <div className="ea-doc-front absolute left-[10%] top-8 h-[310px] w-[74%] rounded-2xl p-6">
                <div className="flex items-center justify-between text-[9px] font-extrabold tracking-[0.1em]">
                  <span className="text-sm tracking-[-0.03em]">e-Aurel</span>
                  <span>2026 / APIP</span>
                </div>
                <span className="mt-5 block text-[8px] font-bold tracking-[0.14em] opacity-60">
                  PENGAWASAN TERINTEGRASI
                </span>
                <p className="mt-2 text-2xl font-bold leading-tight tracking-[-0.04em]">
                  Satu sumber.
                  <br />
                  Satu kepastian.
                </p>
                <div className="my-4 h-px" style={{ background: "var(--doc-line)" }} />
                {[
                  "24 Kegiatan PKPT 2026",
                  "TLHP SIPATUH · 92%",
                  "Audit Awal Gemini AI",
                ].map((row) => (
                  <div
                    key={row}
                    className="flex items-center justify-between border-b py-1.5 text-[10.5px] font-semibold"
                    style={{ borderColor: "var(--doc-line)" }}
                  >
                    <span>{row}</span>
                    <Check size={13} className="text-emerald-700" />
                  </div>
                ))}
                <div className="my-4 flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="h-1 flex-1 rounded-full"
                      style={{ background: "var(--doc-track)" }}
                    />
                  ))}
                  <span
                    className="h-1 flex-1 rounded-full opacity-25"
                    style={{ background: "var(--doc-track)" }}
                  />
                </div>
                <div className="flex justify-between text-[7px] font-bold tracking-[0.09em] opacity-65">
                  <span>TERCATAT. TERLACAK.</span>
                  <span>TERVERIFIKASI.</span>
                </div>
              </div>
              <div className="ea-doc-shield absolute bottom-10 right-1 grid h-[126px] w-[108px] place-items-center rounded-[42%_42%_48%_48%]">
                <ShieldCheck size={66} strokeWidth={1.2} />
              </div>
            </div>

            <div className="absolute right-0 top-4 z-10 flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 text-[11px] font-bold shadow-lg">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" /> 5 Irban · 36 OPD
            </div>
            <div className="absolute bottom-5 left-0 z-10 flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 text-[11px] font-bold shadow-lg">
              <CheckCircle2 size={14} className="text-brand" /> Terhubung ke SIPATUH
            </div>
          </div>
        </div>
      </section>

      {/* 1x3 Leadership Showcase (White Studio Cutouts + Arch Frame) */}
      <section id="pimpinan" className="border-b border-line bg-surface py-12">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-7">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
                Pimpinan Daerah &amp; APIP
              </p>
              <h2 className="text-2xl font-extrabold tracking-[-0.04em] sm:text-3xl">
                Kepemimpinan &amp; Komitmen
              </h2>
            </div>
            <p className="max-w-sm text-xs text-muted">
              Klik kartu untuk mengganti pesan komitmen pimpinan Kabupaten Konawe Selatan.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {LEADERS.map((leader, idx) => (
              <button
                key={leader.role}
                type="button"
                onClick={() => setSpot(idx)}
                className={`flex items-center gap-4 rounded-[22px] border p-4 text-left transition-all cursor-pointer ${
                  spot === idx
                    ? "border-brand bg-surface-elevated shadow-lg"
                    : "border-line bg-canvas hover:border-brand/60"
                }`}
              >
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[40px_40px_12px_12px] border border-brand/35 bg-white">
                  <Image
                    src={leader.photo}
                    alt={leader.name}
                    fill
                    sizes="80px"
                    className="object-contain object-bottom"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-brand">
                    {leader.role}
                  </span>
                  <h3 className="mt-1 text-sm font-bold leading-snug tracking-[-0.02em] text-ink">
                    {leader.name}
                  </h3>
                  <p className="mt-1 text-[11.5px] text-muted">{leader.period}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-[20px] border border-line bg-canvas px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold leading-relaxed text-ink">
                {LEADERS[spot].quote}
              </p>
              <p className="mt-1 text-[11.5px] font-bold text-brand">
                {LEADERS[spot].name} — {LEADERS[spot].role}
              </p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              {LEADERS.map((l, i) => (
                <button
                  key={l.role}
                  type="button"
                  aria-label={l.role}
                  onClick={() => setSpot(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    spot === i ? "w-8 bg-brand" : "w-5 bg-line"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Ekosistem Aplikasi (Exact SIPATUH Card Language) */}
      <section id="aplikasi" className="py-12">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-7">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">
                Ekosistem Aplikasi
              </p>
              <h2 className="text-2xl font-extrabold tracking-[-0.04em] sm:text-3xl">
                Tiga Pilar, Satu Sumber Data
              </h2>
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  ["all", "Semua"],
                  ["internal", "Internal APIP"],
                  ["publik", "Publik & OPD"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    filter === key
                      ? "border-brand/45 bg-brand-soft text-brand"
                      : "border-line bg-surface text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {visibleApps.map((app) => {
              const Icon = app.icon;
              return (
                <Link
                  key={app.id}
                  href={app.href}
                  className="ea-card ea-card-hover flex gap-4 p-5 sm:gap-5"
                >
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[18px] border border-brand/35 bg-brand-soft text-brand">
                    <Icon size={28} strokeWidth={1.9} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-brand">
                      {app.tag}
                    </p>
                    <h3 className="mt-1 text-lg font-bold tracking-[-0.02em] text-ink">
                      {app.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{app.desc}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand">
                      {app.cta} <ArrowRight size={13} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Connected Process Strip */}
          <div
            id="layanan"
            className="mt-5 grid overflow-hidden rounded-[22px] border border-line bg-surface sm:grid-cols-2 lg:grid-cols-4"
          >
            {QUICK_SERVICES.map((svc, idx) => (
              <Link
                key={svc.num}
                href={svc.href}
                className={`group relative p-5 transition-colors hover:bg-brand-soft ${
                  idx < 3 ? "border-b border-line lg:border-b-0 lg:border-r" : ""
                }`}
              >
                <span className="text-[11px] font-extrabold tracking-[0.16em] text-brand">
                  {svc.num}
                </span>
                <ArrowRight
                  size={16}
                  className="absolute right-4 top-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand"
                />
                <h4 className="mt-4 text-[15px] font-bold tracking-[-0.02em] text-ink">
                  {svc.title}
                </h4>
                <p className="mt-1 text-xs text-muted">{svc.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: "var(--footer-bg)" }} className="py-7 text-white/70">
        <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-4 px-5 text-xs sm:px-7">
          <div className="flex items-center gap-3 text-white">
            <Image
              src="/images/konawe-selatan.png"
              alt="Pemkab Konawe Selatan"
              width={26}
              height={30}
              className="h-7 w-auto"
            />
            <div>
              <strong className="block text-[13px]">
                Inspektorat Daerah Kabupaten Konawe Selatan
              </strong>
              <span className="text-[11px] text-white/55">
                Kompleks Perkantoran Pemda Konawe Selatan · Andoolo
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <Image
              src="/images/konsel-setara.png"
              alt="Konsel Setara"
              width={80}
              height={24}
              className="h-6 w-auto"
            />
            <span>
              © 2026 <strong className="text-white">e-Aurel</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Modal QR */}
      <BModal
        open={qrOpen}
        onClose={() => {
          setQrOpen(false);
          setQrVerified(false);
        }}
        title="Verifikasi Surat Elektronik"
        subtitle="Cek keaslian SKBT (Besti-Konsel) atau SP bertanda TTE BSrE"
        maxWidth="max-w-md"
      >
        <label className="mb-1.5 block text-xs font-bold text-muted" htmlFor="qr-input">
          Kode / Nomor Surat
        </label>
        <input
          id="qr-input"
          value={qrCode}
          onChange={(e) => setQrCode(e.target.value)}
          placeholder="Contoh: SKBT-2026-0042"
          className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink outline-none focus:border-brand"
        />
        <BButton className="mt-3 w-full" onClick={() => setQrVerified(true)}>
          Periksa Keaslian (Demo)
        </BButton>
        {qrVerified && (
          <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/12 p-3 text-xs font-semibold text-emerald-500">
            Simulasi: Dokumen <strong>{qrCode || "SKBT-2026-0042"}</strong> terverifikasi aktif
            dan ditandatangani secara elektronik oleh Inspektorat Daerah Kabupaten Konawe Selatan.
          </div>
        )}
      </BModal>
    </div>
  );
}
