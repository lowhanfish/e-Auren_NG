"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { BERANDA, LABEL_PERAN, berandaUntuk, type NamaAplikasi } from "@/constants/aplikasi";
import { useAuthStore } from "@/store/useAuthStore";
import { ThemeSettingsButton, TombolMode } from "@/components/items/ThemeSettingsButton";
import type { UserRole } from "@/types/global";
import { LayarOffline } from "./LayarOffline";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Peran yang boleh membuka halaman ini. Kosong berarti semua peran di aplikasi. */
  roles?: UserRole[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

interface AppShellProps {
  appName: NamaAplikasi;
  appSubtitle: string;
  groups: NavGroup[];
  children: ReactNode;
}

/**
 * Hak akses SIPATUH dan Besti-Konsel diperiksa aplikasi itu sendiri, jadi tabnya selalu tampil.
 * Memakai <a> karena tujuannya aplikasi Next.js lain. Kelasnya sama dengan `tab-aplikasi.tsx` di sana.
 */
function TabAplikasi({ aktif, className }: { aktif: NamaAplikasi; className: string }) {
  return (
    <nav
      aria-label="Pindah aplikasi"
      className={`items-center gap-1 rounded-xl border border-line bg-canvas p-1 ${className}`}
    >
      {(Object.keys(BERANDA) as NamaAplikasi[]).map((nama) => (
        <a
          key={nama}
          href={BERANDA[nama]}
          aria-current={nama === aktif ? "true" : undefined}
          className={`rounded-lg border px-3 py-1.5 text-center text-xs font-bold transition-colors ${
            nama === aktif
              ? "border-brand/30 bg-brand-soft text-brand"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {nama}
        </a>
      ))}
    </nav>
  );
}

/**
 * Pemeriksaan peran di sini hanya mengatur tampilan; izin yang sebenarnya
 * ditegakkan backend pada setiap permintaan data.
 */
/** Menu aktif yang berada di bawah lipatan digulir supaya terlihat. */
const tampakkan = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });

export function AppShell({ appName, appSubtitle, groups, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, pulihkan, keluar } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === "memeriksa") void pulihkan();
    if (status === "keluar") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pulihkan, router, pathname]);

  // Tab aplikasi selalu menuju dasbor; peran tanpa dasbor diteruskan ke berandanya sendiri.
  const beranda = user ? berandaUntuk(user.role) : null;
  const alihkan = pathname === BERANDA[appName] && beranda !== null && beranda !== pathname;
  useEffect(() => {
    if (alihkan && beranda) router.replace(beranda);
  }, [alihkan, beranda, router]);

  if (status === "offline") return <LayarOffline />;
  if (!user || alihkan) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas text-xs text-muted">
        Memeriksa sesi...
      </div>
    );
  }

  const role = user.role;
  const boleh = (item: NavItem) => !item.roles || item.roles.includes(role);
  const halaman = groups.flatMap((g) => g.items).find((i) => i.href === pathname);
  const diizinkan = !halaman || boleh(halaman);

  const menu = groups
    .map((g) => ({ ...g, items: g.items.filter(boleh) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] shrink-0 flex-col border-r border-line bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[70px] shrink-0 items-center justify-between border-b border-line px-4">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-black/10 bg-white shadow-xs">
              <Image
                src="/images/inspektorat.png"
                alt="Inspektorat"
                width={34}
                height={40}
                className="h-8 w-auto object-contain"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-bold tracking-[-0.035em] text-ink">
                {appName}
              </span>
              <span className="block truncate text-[11px] text-muted">
                {appSubtitle}
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Tutup menu"
            className="rounded-lg p-1.5 text-muted hover:bg-brand-soft lg:hidden cursor-pointer"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <TabAplikasi aktif={appName} className="mx-3 mt-3 grid shrink-0 grid-cols-3 sm:hidden" />

        <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto px-3 py-4">
          {menu.map((group) => (
            <div key={group.title} className="mb-6 last:mb-0">
              <p className="mb-2 px-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                {group.title}
              </p>
              <ul className="space-y-1">
                {group.items.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        ref={active ? tampakkan : undefined}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setSidebarOpen(false)}
                        className={`group flex min-h-[42px] items-center gap-3 rounded-xl border px-3 text-[12.5px] font-medium text-ink transition-colors ${
                          active
                            ? "border-brand/35 bg-brand-soft shadow-[inset_3px_0_0_var(--brand)]"
                            : "border-transparent opacity-90 hover:border-line hover:bg-canvas"
                        }`}
                      >
                        <Icon aria-hidden className="shrink-0" size={18} strokeWidth={1.9} />
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        <ChevronRight
                          aria-hidden
                          size={15}
                          className={`shrink-0 transition-opacity ${
                            active ? "opacity-80" : "opacity-0 group-hover:opacity-70"
                          }`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-line p-4">
          <div className="relative rounded-xl border border-line bg-canvas p-3">
            <p className="truncate pr-8 text-sm font-semibold text-ink">{user.fullName}</p>
            <p className="mt-1 truncate text-xs text-muted">{LABEL_PERAN[role]}</p>
            {user.irbanName && (
              <p className="mt-1 truncate text-[11px] text-brand">{user.irbanName}</p>
            )}
            <button
              type="button"
              title="Keluar"
              aria-label="Keluar"
              onClick={() =>
                keluar().catch(() =>
                  toast.error("Belum berhasil keluar karena server tidak menjawab. Coba lagi."),
                )
              }
              className="absolute right-2.5 top-2.5 grid size-8 cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-rose-500/12 hover:text-rose-500"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header
          className="sticky top-0 z-30 flex h-[70px] shrink-0 items-center justify-between gap-4 border-b border-line px-4 backdrop-blur-xl sm:px-6"
          style={{ background: "var(--header-bg)" }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
              className="rounded-xl border border-line bg-surface p-2 text-ink lg:hidden cursor-pointer"
            >
              <Menu size={18} />
            </button>

            <TabAplikasi aktif={appName} className="hidden sm:flex" />
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/"
              className="hidden rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-muted hover:border-brand hover:text-brand md:inline-flex"
            >
              Portal Publik
            </Link>
            <ThemeSettingsButton hanyaWarna />
            <TombolMode />
          </div>
        </header>

        {/* Page Content */}
        <main className="ea-isi mx-auto w-full max-w-[1728px] flex-1 px-4 py-6 sm:px-6 lg:py-[29px]">
          {status === "contoh" && (
            <p
              role="status"
              className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs"
            >
              <strong>Mode contoh.</strong> Server tidak terjangkau, jadi semua isi yang tampil bukan
              data sebenarnya dan perubahan akan hilang.
            </p>
          )}
          {diizinkan ? (
            children
          ) : (
            <div className="ea-card max-w-xl p-6">
              <h1 className="ea-judul">
                Halaman ini di luar hak akses Anda
              </h1>
              <p className="mt-2 text-xs text-muted">
                Anda masuk sebagai {LABEL_PERAN[role]}. Hubungi admin Inspektorat bila memerlukan
                akses ini.
              </p>
              <Link
                href={berandaUntuk(role)}
                className="mt-4 inline-block text-xs font-bold text-brand hover:underline"
              >
                Kembali ke beranda
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
