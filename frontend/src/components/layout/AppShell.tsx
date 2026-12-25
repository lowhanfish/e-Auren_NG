"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";

export interface NavItem {
  label: string;
  href: string;
  desc?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

interface AppShellProps {
  appName: "e-Aurel" | "SIPATUH" | "Besti-Konsel";
  appSubtitle: string;
  groups: NavGroup[];
  children: ReactNode;
}

const APP_SWITCHER = [
  { key: "e-Aurel", href: "/eaurel/dashboard" },
  { key: "SIPATUH", href: "/sipatuh/dashboard" },
  { key: "Besti-Konsel", href: "/besti-konsel/pengajuan" },
] as const;

export function AppShell({ appName, appSubtitle, groups, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleGroup = (title: string) =>
    setCollapsed((prev) => ({ ...prev, [title]: !prev[title] }));

  const filteredGroups = groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (item) =>
          !query.trim() ||
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.desc?.toLowerCase().includes(query.toLowerCase()),
      ),
    }))
    .filter((g) => g.items.length > 0);

  const initials = (user?.fullName ?? "A")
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
                {user?.fullName ?? "Administrator"}
              </p>
              <p className="truncate text-[10.5px] text-muted">
                {user?.role.replaceAll("_", " ") ?? "SUPER ADMIN"}
                {user?.irbanName ? ` · ${user.irbanName}` : ""}
              </p>
            </div>
            <button
              type="button"
              title="Keluar"
              onClick={() => {
                logout();
                router.push("/login");
              }}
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
              {APP_SWITCHER.map((app) => {
                const isCurrent = app.key === appName;
                return (
                  <Link
                    key={app.key}
                    href={app.href}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      isCurrent
                        ? "bg-brand-soft text-brand border border-brand/30"
                        : "text-muted hover:text-ink border border-transparent"
                    }`}
                  >
                    {app.key}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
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
          {children}
        </main>
      </div>
    </div>
  );
}
