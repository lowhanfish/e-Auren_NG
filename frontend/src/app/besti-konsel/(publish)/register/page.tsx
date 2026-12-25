"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { BButton } from "@/components/items/UIPrimitives";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";

export default function BestiRegisterPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link href="/login" className="inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-brand">
            <ArrowLeft size={15} /> Kembali ke Login SSO
          </Link>
          <ThemeSettingsButton />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-5 py-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            toast.success("Pendaftaran Non-ASN dikirim (menunggu persetujuan Admin Besti-Konsel)");
          }}
          className="ea-card w-full p-7 space-y-4"
        >
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">Registrasi Pemohon Non-ASN</h1>
            <p className="mt-1 text-xs text-muted">
              Akun terisolasi khusus layanan SKBT di Besti-Konsel (tidak memiliki akses ke e-Aurel maupun SIPATUH).
            </p>
          </div>
          <input placeholder="Nama Lengkap" required className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm outline-none focus:border-brand" />
          <input placeholder="NIK / Identitas" required className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm outline-none focus:border-brand" />
          <input placeholder="Jabatan (mis. Kepala Desa)" required className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm outline-none focus:border-brand" />
          <input type="password" placeholder="Kata Sandi" required className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm outline-none focus:border-brand" />
          <BButton type="submit" className="w-full">Daftar Akun Non-ASN</BButton>
        </form>
      </main>
    </div>
  );
}
