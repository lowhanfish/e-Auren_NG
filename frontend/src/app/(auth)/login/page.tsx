"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/useAuthStore";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";
import { BButton } from "@/components/items/UIPrimitives";
import { API_BASE_URL } from "@/lib/api";
import type { UserRole } from "@/types/global";

const ROLE_OPTIONS: { value: UserRole; label: string; redirect: string }[] = [
  { value: "SUPER_ADMIN", label: "Inspektur / Super Admin", redirect: "/eaurel/dashboard" },
  { value: "ADMIN_IRBAN", label: "Admin Irban I", redirect: "/eaurel/dashboard" },
  { value: "AUDITOR", label: "Auditor Ahli Muda", redirect: "/eaurel/audit-ai" },
  { value: "BUPATI", label: "Bupati Konawe Selatan (Read-Only)", redirect: "/eaurel/dashboard" },
  { value: "PEMOHON_ASN", label: "ASN Pemohon SKBT", redirect: "/besti-konsel/pengajuan" },
];

export default function LoginPage() {
  const router = useRouter();
  const loginDemo = useAuthStore((s) => s.loginDemo);
  const [username, setUsername] = useState("administrator");
  const [password, setPassword] = useState("••••••••");
  const [role, setRole] = useState<UserRole>("SUPER_ADMIN");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = username.trim() || "administrator";
    const target = ROLE_OPTIONS.find((r) => r.value === role)?.redirect ?? "/eaurel/dashboard";
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ identifier: id, password }),
      });
      if (res.ok) {
        const body = await res.json();
        const backendRole = body?.data?.user?.role;
        const mappedRole: UserRole =
          backendRole === "superadmin"
            ? "SUPER_ADMIN"
            : backendRole === "admin_irban"
              ? "ADMIN_IRBAN"
              : backendRole === "auditor"
                ? "AUDITOR"
                : backendRole === "bupati"
                  ? "BUPATI"
                  : role;
        loginDemo(mappedRole, body?.data?.user?.nama || id);
        toast.success(`Berhasil masuk (${body?.data?.mode?.toUpperCase() ?? "SSO"})`);
        router.push(target);
        return;
      }
    } catch {
      // Backend offline: fall through to frontend preview mode
    }
    loginDemo(role, id);
    toast.success(`Masuk mode preview sebagai ${ROLE_OPTIONS.find((r) => r.value === role)?.label}`);
    router.push(target);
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
            <ShieldCheck size={14} /> Single Sign-On · Standar SIPATUH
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
              Mode preview frontend: pilih peran demo untuk melihat cakupan akses.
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
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm outline-none focus:border-brand"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-role" className="mb-1.5 block text-xs font-bold text-muted">
              Simulasi Peran (Frontend Preview)
            </label>
            <select
              id="login-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="h-11 w-full rounded-xl border border-line bg-canvas px-3 text-sm outline-none focus:border-brand"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <BButton type="submit" className="w-full h-11 text-sm">
            Masuk dengan SSO EGOV
          </BButton>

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
