"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { APLIKASI, LABEL_PERAN, berandaUntuk, type NamaAplikasi } from "@/constants/aplikasi";
import { useAuthStore } from "@/store/useAuthStore";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";
import type { UserRole } from "@/types/global";
import { LayarOffline } from "./LayarOffline";

export interface NavItem {
  label: string;
  href: string;
  desc?: string;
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
  appSubtitle: string;
  groups: NavGroup[];
  children: ReactNode;
}

/**
 * Pemeriksaan peran di sini hanya mengatur tampilan; izin yang sebenarnya
 * ditegakkan backend pada setiap permintaan data.
 */
export function AppShell({ appName, appSubtitle, groups, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, pulihkan, keluar } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (status === "memeriksa") void pulihkan();
    if (status === "keluar") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pulihkan, router, pathname]);

  if (status === "offline") return <LayarOffline />;
  if (!user) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas text-xs text-muted">
        Memeriksa sesi...
      </div>
    );
  }

  const role = user.role;
  const boleh = (item: NavItem) =>
    APLIKASI[appName].roles.includes(role) && (!item.roles || item.roles.includes(role));
  const halaman = groups.flatMap((g) => g.items).find((i) => i.href === pathname);
  const diizinkan = halaman ? boleh(halaman) : APLIKASI[appName].roles.includes(role);
  const aplikasi = (Object.keys(APLIKASI) as NamaAplikasi[]).filter((a) =>
    APLIKASI[a].roles.includes(role),
  );
  const urlAsli = APLIKASI[appName].url;

  const toggleGroup = (title: string) =>
    setCollapsed((prev) => ({ ...prev, [title]: !prev[title] }));

  const filteredGroups = groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (item) =>
          boleh(item) &&
          (!query.trim() ||
            item.label.toLowerCase().includes(query.toLowerCase()) ||
            item.desc?.toLowerCase().includes(query.toLowerCase())),
      ),
    }))
    .filter((g) => g.items.length > 0);

  const initials = user.fullName
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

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
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-black/10 bg-white shadow-xs">
              <Image
                src="/images/inspektorat.png"
                alt="Inspektorat"
                width={26}
                height={30}
                className="h-7 w-auto object-contain"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-black tracking-[-0.035em] text-ink">
                {appName}
              </span>
              <span className="block truncate text-[10.5px] font-medium text-muted">
                {appSubtitle}
              </span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-lg p-1.5 text-muted hover:bg-brand-soft lg:hidden cursor-pointer"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Menu Search */}
        <div className="shrink-0 px-3 pt-3">
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-2.5 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari menu..."
              className="h-9 w-full rounded-xl border border-line bg-canvas pl-8 pr-3 text-xs text-ink outline-none focus:border-brand"
            />
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
          {filteredGroups.map((group) => {
            const isClosed = collapsed[group.title] && !query.trim();
            return (
              <div key={group.title}>
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="mb-1 flex w-full items-center justify-between px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted hover:text-ink cursor-pointer"
                >
                  <span>{group.title}</span>
                  {isClosed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                </button>
                {!isClosed && (
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <li key={item.href + item.label}>
                          <Link
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            className={`block rounded-xl border px-3 py-2 transition-all ${
                              active
                                ? "border-brand/35 bg-brand-soft text-ink shadow-[inset_3px_0_0_var(--brand)]"
                                : "border-transparent text-ink/85 hover:border-line hover:bg-canvas hover:text-ink"
                            }`}
                          >
                            <span
                              className={`block text-[12.5px] leading-snug ${
                                active ? "font-bold text-ink" : "font-semibold text-ink/90"
                              }`}
                            >
                              {item.label}
                              {item.contoh && (
                                <span className="ml-1.5 rounded-full bg-amber-500/12 px-1.5 py-px text-[9.5px] font-bold text-amber-500">
                                  contoh
                                </span>
                              )}
                            </span>
                            {item.desc && (
                              <span
                                className={`block truncate text-[10.5px] ${
                                  active ? "text-ink/70" : "text-muted"
                                }`}
                              >
                                {item.desc}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="shrink-0 border-t border-line p-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas p-2.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-brand/30 bg-brand-soft text-xs font-extrabold text-brand">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-ink">
                {user.fullName}
              </p>
              <p className="truncate text-[10.5px] text-muted">
                {LABEL_PERAN[role]}
                {user.irbanName ? ` · ${user.irbanName}` : ""}
              </p>
            </div>
            <button
              type="button"
              title="Keluar"
              aria-label="Keluar"
              onClick={() =>
                keluar().catch(() =>
                  toast.error("Belum berhasil keluar karena server tidak menjawab. Coba lagi."),
                )
              }
              className="rounded-lg p-1.5 text-muted hover:bg-rose-500/12 hover:text-rose-500 cursor-pointer"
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

            {/* App Ecosystem Switcher */}
            <div className="hidden items-center gap-1 rounded-xl border border-line bg-canvas p-1 sm:flex">
              {aplikasi.map((nama) => {
                const isCurrent = nama === appName;
                return (
                  <Link
                    key={nama}
                    href={berandaUntuk(nama, role)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      isCurrent
                        ? "bg-brand-soft text-brand border border-brand/30"
                        : "text-muted hover:text-ink border border-transparent"
                    }`}
                  >
                    {nama}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {urlAsli && (
              <a
                href={urlAsli}
                className="hidden items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-muted hover:border-brand hover:text-brand md:inline-flex"
              >
                Buka {appName} <ExternalLink size={13} />
              </a>
            )}
            <Link
              href="/"
              className="hidden rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-muted hover:border-brand hover:text-brand md:inline-flex"
            >
              Portal Publik
            </Link>
            <ThemeSettingsButton />
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {status === "contoh" && (
            <p
              role="status"
              className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs"
            >
              <strong>Mode contoh.</strong> Server tidak terjangkau, jadi semua isi yang tampil bukan
              data sebenarnya dan perubahan akan hilang.
            </p>
          )}
          {diizinkan && halaman?.contoh && (
            <p
              role="status"
              className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs"
            >
              <strong>Isi halaman ini masih contoh.</strong>{" "}
              {appName === "e-Aurel"
                ? "Modulnya belum dibangun di server."
                : `Halaman ini belum mengambil data dari ${appName}.`}{" "}
              Jangan dipakai sebagai rujukan.
            </p>
          )}
          {diizinkan ? (
            children
          ) : (
            <div className="ea-card max-w-xl p-6">
              <h1 className="text-lg font-extrabold tracking-tight">
                Halaman ini di luar hak akses Anda
              </h1>
              <p className="mt-2 text-xs text-muted">
                Anda masuk sebagai {LABEL_PERAN[role]}. Hubungi admin Inspektorat bila memerlukan
                akses ini.
              </p>
              <Link
                href={berandaUntuk(aplikasi[0], role)}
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
