import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";

/** Kerangka halaman publik di luar beranda. */
export function HalamanPublik({
  children,
  lebar = "max-w-xl",
}: {
  children: ReactNode;
  lebar?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-brand"
          >
            <ArrowLeft size={15} /> Kembali ke Portal e-Aurel
          </Link>
          <ThemeSettingsButton />
        </div>
      </header>
      <main className={`mx-auto w-full ${lebar} flex-1 px-5 py-12`}>{children}</main>
    </div>
  );
}
