"use client";

import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BButton } from "@/components/items/UIPrimitives";
import { PilihanContoh } from "@/components/layout/LayarOffline";
import { ApiError } from "@/lib/api_error";
import { useAuthStore } from "@/store/useAuthStore";
import type { UserRole } from "@/types/global";

const inputCls =
  "mt-1.5 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base text-ink sm:text-sm";

function tujuan(role: UserRole): string {
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  // Hanya alamat di dalam portal, supaya tautan login tidak bisa mengarahkan ke situs lain
  if (/^\/(eaurel|sipatuh|besti-konsel)\/[\w/-]*$/.test(next)) return next;
  return role === "PEMOHON_ASN" ? "/besti-konsel/pengajuan" : "/eaurel/dashboard";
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
    <div className="grid min-h-screen bg-surface text-ink lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="flex flex-col justify-between gap-10 bg-sidebar px-6 py-6 text-white sm:px-10 lg:py-10">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/images/konawe-selatan.png"
            alt="Lambang Kabupaten Konawe Selatan"
            width={36}
            height={43}
            className="h-10 w-auto"
          />
          <span className="text-sm leading-snug">
            Inspektorat Daerah
            <span className="block text-white/65">Kabupaten Konawe Selatan</span>
          </span>
        </Link>
        <div className="hidden max-w-sm lg:block">
          <p className="text-2xl font-semibold leading-snug">
            Dari rencana pengawasan sampai temuan selesai ditindaklanjuti.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            Gunakan akun EGOV Anda. Halaman yang terbuka mengikuti peran dan wilayah Irban yang
            didaftarkan admin.
          </p>
        </div>
        <p className="hidden text-xs text-white/60 lg:block">
          Kompleks Perkantoran Pemda Konawe Selatan, Andoolo
        </p>
      </aside>

      <main className="flex items-start px-6 py-10 sm:px-10 lg:items-center lg:px-20">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold tracking-tight">Masuk ke portal</h1>
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {galat && (
              <p
                role="alert"
                className="border-l-[3px] border-rose-500 bg-rose-500/10 px-3 py-2.5 text-sm"
              >
                {galat}
              </p>
            )}
            <label className="block text-sm font-medium">
              NIP atau username EGOV
              <input
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className={inputCls}
                required
              />
            </label>
            <label className="block text-sm font-medium">
              Kata sandi
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                required
              />
            </label>
            <BButton type="submit" disabled={proses} className="h-11 w-full text-sm">
              {proses ? "Memeriksa…" : "Masuk"}
            </BButton>
          </form>

          {offline && (
            <div role="alert" className="mt-6 rounded-xl border border-line bg-canvas p-4">
              <p className="mb-4 text-sm">
                Server tidak terjangkau, jadi login belum bisa diproses. Sementara itu Anda bisa
                melihat tampilan dengan data contoh.
              </p>
              <PilihanContoh onBuka={(role) => router.push(tujuan(role))} />
            </div>
          )}

          <p className="mt-8 text-sm text-muted">
            Kepala desa atau pemohon non-ASN?{" "}
            <Link href="/besti-konsel/register" className="font-medium text-brand hover:underline">
              Daftar di Besti-Konsel
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
