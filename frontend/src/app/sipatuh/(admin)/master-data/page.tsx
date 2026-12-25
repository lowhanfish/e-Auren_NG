import { StatusBadge } from "@/components/items/UIPrimitives";

const MASTER = [
  { grup: "Jenis Pemeriksaan", isi: "Audit Kinerja, Audit Ketaatan, Audit Investigasi, Reviu, Monev" },
  { grup: "Status Rekomendasi", isi: "Sesuai, Dalam Proses, Belum Ditindaklanjuti, TPTD" },
  { grup: "Template Surat Peringatan", isi: "Template SP1 (≥30h), SP2 (≥45h), SP3 (≥60h)" },
];

export default function MasterDataPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Master &amp; Administrasi</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Master Data SIPATUH</h1>
        <p className="mt-1 text-xs text-muted">Referensi jenis pemeriksaan, status rekomendasi, dan template surat peringatan.</p>
      </div>
      <div className="grid gap-3">
        {MASTER.map((m) => (
          <div key={m.grup} className="ea-card p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink">{m.grup}</h2>
              <p className="mt-1 text-xs text-muted">{m.isi}</p>
            </div>
            <StatusBadge label="Aktif" tone="success" />
          </div>
        ))}
      </div>
    </div>
  );
}
