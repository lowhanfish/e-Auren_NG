"use client";

import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck, User } from "lucide-react";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";
import { BButton } from "@/components/items/UIPrimitives";
import { PilihanContoh } from "@/components/layout/LayarOffline";
import { berandaUntuk } from "@/constants/aplikasi";
import { ApiError } from "@/lib/api_error";
import { useAuthStore } from "@/store/useAuthStore";
import type { UserRole } from "@/types/global";

function tujuan(role: UserRole): string {
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  // Hanya alamat di dalam portal, supaya tautan login tidak bisa mengarahkan ke situs lain
  if (/^\/(eaurel|sipatuh|besti-konsel)\/[\w/-]*$/.test(next)) return next;
  return berandaUntuk(role === "PEMOHON_ASN" ? "Besti-Konsel" : "e-Aurel", role);
}

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const masuk = useAuthStore((s) => s.masuk);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [proses, setProses] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setProses(true);
    setGalat(null);
    setOffline(false);
    try {
      const user = await masuk(identifier.trim(), password);
      queryClient.clear();
      router.push(tujuan(user.role));
    } catch (err) {
      setPassword("");
      setProses(false);
      if (err instanceof ApiError) setGalat(err.message);
      else setOffline(true);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="border-b border-line bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-brand">
            <ArrowLeft size={15} /> Kembali ke Portal e-Aurel
          </Link>
          <ThemeSettingsButton />
        </div>
      </header>

      <main className="mx-auto grid flex-1 w-full max-w-5xl items-center gap-10 px-5 py-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-brand-soft px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand">
            <ShieldCheck size={14} /> Login EGOV · Standar SIPATUH
          </div>
          <h1 className="text-4xl font-black leading-[1.05] tracking-[-0.045em] sm:text-5xl">
            Satu Akun EGOV.<br />
            <span className="text-brand">Tiga Ekosistem.</span>
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Autentikasi terpusat menggunakan kredensial <strong>EGOV</strong> dan profil{" "}
            <strong>SIMPEG</strong> Kabupaten Konawe Selatan. Hak akses diatur otomatis sesuai
            peran pada <strong>e-Aurel</strong>, <strong>SIPATUH</strong>, dan{" "}
            <strong>Besti-Konsel</strong>.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <Image src="/images/konawe-selatan.png" alt="Pemkab Konsel" width={36} height={42} className="h-10 w-auto" />
            <Image src="/images/inspektorat.png" alt="Inspektorat" width={36} height={42} className="h-10 w-auto" />
            <div className="text-xs text-muted">
              <strong className="block text-ink">Inspektorat Daerah</strong>
              Kabupaten Konawe Selatan
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="ea-card p-7 space-y-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">Masuk ke e-Aurel</h2>
            <p className="mt-1 text-xs text-muted">
              Gunakan akun EGOV Anda.
            </p>
          </div>

          <div>
            <label htmlFor="login-user" className="mb-1.5 block text-xs font-bold text-muted">
              Username / NIP EGOV
            </label>
            <div className="relative">
              <User size={15} className="pointer-events-none absolute left-3 top-3.5 text-muted" />
              <input
                id="login-user"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm outline-none focus:border-brand"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-pass" className="mb-1.5 block text-xs font-bold text-muted">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock size={15} className="pointer-events-none absolute left-3 top-3.5 text-muted" />
              <input
                id="login-pass"
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm outline-none focus:border-brand"
                required
              />
            </div>
          </div>

          {galat && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs"
            >
              {galat}
            </p>
          )}

          <BButton type="submit" disabled={proses} className="w-full h-11 text-sm">
            {proses ? "Memeriksa..." : "Masuk"}
          </BButton>

          {offline && (
            <div
              role="alert"
              className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs"
            >
              <p className="mb-3">
                Server tidak terjangkau, jadi login belum bisa diproses. Sementara itu Anda bisa
                melihat tampilan dengan data contoh.
              </p>
              <PilihanContoh onBuka={(role) => router.push(tujuan(role))} />
            </div>
          )}

          <p className="border-t border-line pt-3 text-center text-[11.5px] text-muted">
            Pemohon Non-ASN?{" "}
            <Link href="/besti-konsel/register" className="font-bold text-brand hover:underline">
              Daftar khusus Besti-Konsel
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
