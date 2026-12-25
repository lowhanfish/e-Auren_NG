"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { X, AlertTriangle } from "lucide-react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface BButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md";
}

export function BButton({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: BButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap";
  const sizes = size === "sm" ? "h-8 px-3 text-xs rounded-lg" : "h-10 px-4 text-xs rounded-xl";
  const variants: Record<Variant, string> = {
    primary: "bg-accent text-accent-ink hover:brightness-105",
    secondary: "border border-line bg-surface text-ink hover:border-brand hover:text-brand",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
    ghost: "bg-transparent text-muted hover:text-ink hover:bg-brand-soft",
  };
  return <button className={`${base} ${sizes} ${variants[variant]} ${className}`} {...props} />;
}

interface BModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
}

export function BModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-lg",
}: BModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl`}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-ink">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1 text-muted hover:bg-brand-soft hover:text-ink cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
  loading?: boolean;
}

export function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  itemName,
  loading = false,
}: ConfirmDeleteModalProps) {
  return (
    <BModal open={open} onClose={onClose} title="Konfirmasi Hapus" maxWidth="max-w-md">
      <div className="flex items-start gap-3.5 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm">
        <AlertTriangle className="mt-0.5 shrink-0 text-rose-500" size={18} />
        <p className="text-xs leading-relaxed text-ink">
          Apakah Anda yakin ingin menghapus data <strong>{itemName}</strong>? Tindakan ini tidak
          dapat dibatalkan.
        </p>
      </div>
      <div className="mt-5 flex items-center justify-end gap-2">
        <BButton variant="secondary" onClick={onClose} disabled={loading}>
          Batal
        </BButton>
        <BButton variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? "Menghapus..." : "Ya, Hapus"}
        </BButton>
      </div>
    </BModal>
  );
}

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: BadgeTone;
}) {
  const tones: Record<BadgeTone, string> = {
    neutral: "bg-brand-soft text-brand border-brand/25",
    success: "bg-emerald-500/12 text-emerald-500 border-emerald-500/25",
    warning: "bg-amber-500/12 text-amber-500 border-amber-500/25",
    danger: "bg-rose-500/12 text-rose-500 border-rose-500/25",
    info: "bg-sky-500/12 text-sky-500 border-sky-500/25",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tones[tone]}`}
    >
      {label}
    </span>
  );
}
