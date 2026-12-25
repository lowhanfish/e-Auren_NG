import { StatusBadge } from "@/components/items/UIPrimitives";

const MENUS = ["Dashboard SKBT", "Pengajuan SKBT", "Tinjauan Permohonan", "Data Temuan", "Arsip Surat", "Laporan", "Audit Log", "Master & RBAC"];

export default function BestiMenuPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Master &amp; RBAC</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Menu Dinamis Besti-Konsel</h1>
        <p className="mt-1 text-xs text-muted">Pengaturan struktur navigasi berbasis izin role (`auth_menus`).</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MENUS.map((m, i) => (
          <div key={m} className="ea-card p-4 flex items-center justify-between">
            <span className="text-xs font-bold text-ink">{i + 1}. {m}</span>
            <StatusBadge label="Aktif" tone="success" />
          </div>
        ))}
      </div>
    </div>
  );
}
