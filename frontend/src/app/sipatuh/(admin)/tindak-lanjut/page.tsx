import { StatusBadge } from "@/components/items/UIPrimitives";

const LOGS = [
  { tgl: "22 Jun 2026", lhp: "04/LHP/2026", opd: "Dinas Kesehatan", catatan: "Penyerahan bukti setor tahap I (60%)", verifikator: "Irban I", status: "Dalam Proses" },
  { tgl: "19 Jun 2026", lhp: "03/LHP/2026", opd: "Dinas Pendidikan", catatan: "Bukti SSP pajak daerah diverifikasi lengkap", verifikator: "Irban II", status: "Sesuai" },
];

export default function TindakLanjutPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Operasional Pengawasan</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Tindak Lanjut &amp; Verifikasi Manual</h1>
        <p className="mt-1 text-xs text-muted">Histori tindak lanjut bersifat <strong>append-only</strong>; status Sesuai 100% ditetapkan manual oleh verifikator.</p>
      </div>
      <div className="grid gap-4">
        {LOGS.map((l) => (
          <div key={l.lhp + l.tgl} className="ea-card p-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-brand font-bold">{l.lhp} · {l.tgl}</p>
              <h2 className="mt-1 text-base font-bold text-ink">{l.opd}</h2>
              <p className="mt-1 text-xs text-muted">{l.catatan} — Verifikator: <strong>{l.verifikator}</strong></p>
            </div>
            <StatusBadge label={l.status} tone={l.status === "Sesuai" ? "success" : "warning"} />
          </div>
        ))}
      </div>
    </div>
  );
}
