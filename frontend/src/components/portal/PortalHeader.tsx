import Image from "next/image";
import Link from "next/link";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";

export function PortalHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Image
            src="/images/konawe-selatan.png"
            alt="Lambang Kabupaten Konawe Selatan"
            width={34}
            height={40}
            className="h-10 w-auto shrink-0"
            priority
          />
          <span className="min-w-0 text-sm leading-tight">
            <span className="block font-semibold text-ink">Inspektorat Daerah</span>
            <span className="block truncate text-muted">Kabupaten Konawe Selatan</span>
          </span>
        </Link>
        <nav aria-label="Menu portal" className="flex shrink-0 items-center gap-5 text-sm">
          <Link href="/#aplikasi" className="hidden text-muted hover:text-ink md:block">
            Aplikasi
          </Link>
          <Link href="/jdih" className="hidden text-muted hover:text-ink sm:block">
            Peraturan
          </Link>
          <Link href="/besti-konsel/verifikasi" className="hidden text-muted hover:text-ink sm:block">
            Cek surat
          </Link>
          <ThemeSettingsButton />
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-xl bg-accent px-5 font-semibold text-accent-ink hover:brightness-110"
          >
            Masuk
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function PortalFooter() {
  return (
    <footer className="bg-sidebar text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-8 text-sm">
        <div className="flex items-center gap-4">
          <Image src="/images/inspektorat.png" alt="" width={40} height={50} className="h-12 w-auto" />
          <p className="leading-snug">
            Inspektorat Daerah Kabupaten Konawe Selatan
            <span className="block text-white/65">
              Kompleks Perkantoran Pemda Konawe Selatan, Andoolo
            </span>
          </p>
        </div>
        <nav aria-label="Tautan bawah" className="flex flex-wrap gap-x-5 gap-y-2 text-white/80">
          <Link href="/jdih" className="hover:text-white">
            Peraturan
          </Link>
          <Link href="/besti-konsel/verifikasi" className="hover:text-white">
            Cek surat
          </Link>
          <Link href="/login" className="hover:text-white">
            Masuk
          </Link>
        </nav>
      </div>
    </footer>
  );
}
