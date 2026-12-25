"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, QrCode } from "lucide-react";
import { BButton } from "@/components/items/UIPrimitives";
import { ThemeSettingsButton } from "@/components/items/ThemeSettingsButton";

export default function BestiVerifikasiPage() {
  const [code, setCode] = useState("");
  const [done, setDone] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-brand">
            <ArrowLeft size={15} /> Kembali ke Portal e-Aurel
          </Link>
          <ThemeSettingsButton />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-5 py-12">
        <div className="ea-card w-full p-7 space-y-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl border border-brand/30 bg-brand-soft text-brand">
              <QrCode size={22} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">Verifikasi QR SKBT</h1>
              <p className="text-xs text-muted">Layanan publik Besti-Konsel</p>
            </div>
          </div>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Masukkan kode surat (mis. SKBT-2026-0042)"
            className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm outline-none focus:border-brand"
          />
          <BButton className="w-full" onClick={() => setDone(true)}>
            Verifikasi Keaslian
          </BButton>
          {done && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/12 p-3.5 text-xs text-emerald-500">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>
                <strong>Simulasi Valid:</strong> Dokumen {code || "SKBT-2026-0042"} terdaftar resmi
                di Inspektorat Daerah Kabupaten Konawe Selatan.
              </span>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
