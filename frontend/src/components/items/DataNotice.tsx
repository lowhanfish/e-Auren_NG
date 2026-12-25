"use client";

import { AlertTriangle, WifiOff } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { BButton } from "./UIPrimitives";

/** Penanda bahwa angka/baris yang tampil adalah contoh, bukan data backend. */
export function MockNotice({ show, text }: { show?: boolean; text?: string }) {
  // Dalam mode contoh, kerangka halaman sudah menampilkan pemberitahuan yang sama
  const modeContoh = useAuthStore((s) => s.status === "contoh");
  if (!show || modeContoh) return null;
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-ink"
    >
      <WifiOff size={15} className="mt-0.5 shrink-0 text-amber-500" />
      <p>
        {text ?? (
          <>
            <strong>Data contoh.</strong> Backend tidak terjangkau. Perubahan hanya tersimpan
            sementara di browser ini dan hilang saat halaman dimuat ulang.
          </>
        )}
      </p>
    </div>
  );
}

export function ErrorNotice({ error, onRetry }: { error: Error | null; onRetry?: () => void }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-ink"
    >
      <AlertTriangle size={15} className="shrink-0 text-rose-500" />
      <p className="flex-1">{error.message}</p>
      {onRetry && (
        <BButton size="sm" variant="secondary" onClick={onRetry}>
          Coba lagi
        </BButton>
      )}
    </div>
  );
}

/** Baris tabel untuk kondisi memuat atau kosong. */
export function TableStateRow({
  colSpan,
  loading,
  text,
}: {
  colSpan: number;
  loading: boolean;
  text: string;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-10 text-center text-muted">
        {loading ? "Memuat data..." : text}
      </td>
    </tr>
  );
}
