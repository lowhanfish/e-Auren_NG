"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/useAuthStore";
import { APLIKASI, LABEL_PERAN, type NamaAplikasi } from "@/constants/aplikasi";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";
import { BButton } from "@/components/items/UIPrimitives";
import type { UserRole } from "@/types/global";
import { LayarOffline } from "./LayarOffline";

export interface NavItem {
  label: string;
  href: string;
  /** Peran yang boleh membuka halaman ini. Kosong berarti semua peran di aplikasi. */
  roles?: UserRole[];
  /** Halaman belum tersambung ke data sebenarnya. */
  contoh?: boolean;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

interface AppShellProps {
  appName: NamaAplikasi;
  groups: NavGroup[];
  children: ReactNode;
}

function LayarPesan({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-5 text-sm text-muted">
      {children}
    </div>
  );
}

/**
 * Kerangka bersama ketiga aplikasi. Pemeriksaan peran di sini hanya mengatur tampilan;
 * izin yang sebenarnya ditegakkan backend pada setiap permintaan data.
 */
export function AppShell({ appName, groups, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, pulihkan, keluar } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === "memeriksa") void pulihkan();
    if (status === "keluar") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pulihkan, router, pathname]);

  if (status === "offline") return <LayarOffline />;
  if (!user) return <LayarPesan>Memeriksa sesi…</LayarPesan>;

  const role = user.role;
  const boleh = (item: NavItem) =>
    APLIKASI[appName].roles.includes(role) && (!item.roles || item.roles.includes(role));
  const menu = groups
    .map((g) => ({ ...g, items: g.items.filter(boleh) }))
    .filter((g) => g.items.length > 0);
  const halaman = groups.flatMap((g) => g.items).find((i) => i.href === pathname);
  const diizinkan = halaman ? boleh(halaman) : APLIKASI[appName].roles.includes(role);
  const aplikasi = (Object.keys(APLIKASI) as NamaAplikasi[]).filter((a) =>
    APLIKASI[a].roles.includes(role),
  );
  const urlAsli = APLIKASI[appName].url;

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col bg-sidebar text-white transition-[translate,visibility] duration-200 lg:visible lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-4">
          <Link href="/" className="flex min-w-0 items-center gap-3" title="Ke halaman portal">
            <Image
              src="/images/konawe-selatan.png"
              alt=""
              width={28}
              height={33}
              className="h-8 w-auto"
            />
            <span className="min-w-0 leading-tight">
              <span className="block text-base font-semibold">{appName}</span>
              <span className="block text-xs text-white/65">Inspektorat Konsel</span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Tutup menu"
            className="cursor-pointer p-1.5 text-white/70 hover:text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Menu utama" className="flex-1 space-y-5 overflow-y-auto py-4">
          {menu.map((group) => (
            <div key={group.title}>
              <p className="mb-1 px-4 text-xs text-white/55">{group.title}</p>
              <ul>
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center justify-between gap-2 border-l-[3px] py-2 pl-[13px] pr-4 text-sm ${
                          active
                            ? "border-mark bg-white/10 font-medium text-white"
                            : "border-transparent text-white/80 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {item.label}
                        {item.contoh && <span className="text-xs text-white/50">contoh</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 border-t border-white/12 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.fullName}</p>
            <p className="truncate text-xs text-white/65">
              {[LABEL_PERAN[role], user.irbanName].filter(Boolean).join(", ")}
            </p>
          </div>
          <button
            type="button"
            aria-label="Keluar"
            title="Keluar"
            onClick={() =>
              keluar().catch(() =>
                toast.error("Belum berhasil keluar karena server tidak menjawab. Coba lagi."),
              )
            }
            className="cursor-pointer rounded p-2 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6">
          <div className="flex h-full min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
              className="cursor-pointer rounded border border-line p-2 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <nav aria-label="Pindah aplikasi" className="flex h-full gap-4 sm:gap-6">
              {aplikasi.map((nama) => (
                <Link
                  key={nama}
                  href={APLIKASI[nama].beranda}
                  aria-current={nama === appName ? "true" : undefined}
                  className={`flex items-center whitespace-nowrap border-b-2 pt-0.5 text-xs sm:text-sm ${
                    nama === appName
                      ? "border-mark font-semibold text-ink"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {nama}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {urlAsli && (
              <a
                href={urlAsli}
                className="hidden items-center gap-1.5 text-sm font-medium text-brand hover:underline md:inline-flex"
              >
                Buka {appName} <ExternalLink size={14} />
              </a>
            )}
            <ThemeSettingsButton />
          </div>
        </header>

        {status === "contoh" && (
          <p
            role="status"
            className="border-b border-line bg-mark/20 px-4 py-2.5 text-sm text-ink sm:px-6"
          >
            <strong className="font-semibold">Mode contoh.</strong> Server tidak terjangkau, jadi semua
            isi yang tampil bukan data sebenarnya dan perubahan akan hilang.
          </p>
        )}

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {diizinkan ? (
            <>
              {halaman?.contoh && (
                <p
                  role="status"
                  className="mb-6 border-l-[3px] border-amber-500 bg-surface px-4 py-3 text-sm text-ink"
                >
                  <strong className="font-semibold">Isi halaman ini masih contoh.</strong>{" "}
                  {appName === "e-Aurel"
                    ? "Modulnya belum dibangun di server."
                    : `Halaman ini belum mengambil data dari ${appName}.`}{" "}
                  Jangan dipakai sebagai rujukan.
                </p>
              )}
              {children}
            </>
          ) : (
            <div className="ea-card max-w-xl p-6">
              <h1 className="text-lg font-semibold">Halaman ini di luar hak akses Anda</h1>
              <p className="mt-2 text-sm text-muted">
                Anda masuk sebagai {LABEL_PERAN[role]}. Hubungi admin Inspektorat bila memerlukan
                akses ini.
              </p>
              <Link href={APLIKASI[aplikasi[0]].beranda} className="mt-4 inline-block">
                <BButton variant="secondary">Kembali ke beranda</BButton>
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
