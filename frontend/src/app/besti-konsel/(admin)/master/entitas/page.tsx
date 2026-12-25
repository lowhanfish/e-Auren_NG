import { StatusBadge } from "@/components/items/UIPrimitives";

export default function BestiEntitasPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Master &amp; RBAC</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Master Entitas (OPD &amp; Desa)</h1>
        <p className="mt-1 text-xs text-muted">Sinkronisasi OPD aktif dari <strong>SIMPEG</strong> dan daftar desa untuk pemohon Non-ASN.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="ea-card p-5 space-y-1.5">
          <StatusBadge label="SIMPEG Read-Only" tone="info" />
          <h2 className="pt-1 text-base font-bold text-ink">36 OPD / Unit Kerja</h2>
          <p className="text-xs text-muted">Terhubung otomatis dengan identitas ASN EGOV.</p>
        </div>
        <div className="ea-card p-5 space-y-1.5">
          <StatusBadge label="Lokal Besti-Konsel" />
          <h2 className="pt-1 text-base font-bold text-ink">336 Desa / Kelurahan</h2>
          <p className="text-xs text-muted">Cakupan pemohon SKBT Kepala Desa &amp; Perangkat Desa.</p>
        </div>
      </div>
    </div>
  );
}
