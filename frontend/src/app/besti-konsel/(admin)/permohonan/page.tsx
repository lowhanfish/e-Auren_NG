"use client";

import { toast } from "sonner";
import { BButton, StatusBadge } from "@/components/items/UIPrimitives";

const PERMOHONAN = [
  { no: "SKBT-2026-0045", nama: "Budi Santoso, S.Sos.", jenis: "ASN (EGOV)", sla: "1 hari", cek: "Bebas Temuan", status: "Menunggu Tinjauan" },
  { no: "SKBT-2026-0044", nama: "H. La Ode Jamal", jenis: "Non-ASN (Kades)", sla: "2 hari", cek: "Bebas Temuan", status: "Disetujui" },
  { no: "SKBT-2026-0043", nama: "Rahmat Hidayat, S.T.", jenis: "ASN (EGOV)", sla: "3 hari", cek: "Ada Temuan (SIPATUH)", status: "Ditahan" },
];

export default function BestiPermohonanPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Layanan SKBT</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Tinjauan Permohonan Berjenjang</h1>
        <p className="mt-1 text-xs text-muted">Verifikasi pengajuan SKBT beserta status cek otomatis temuan dari <strong>SIPATUH</strong>.</p>
      </div>
      <div className="ea-card overflow-x-auto p-4">
        <table className="w-full min-w-[740px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-[10.5px] font-extrabold uppercase tracking-wider text-muted">
              <th className="px-3 py-3">Nomor</th>
              <th className="px-3 py-3">Pemohon</th>
              <th className="px-3 py-3">Kategori</th>
              <th className="px-3 py-3">SLA</th>
              <th className="px-3 py-3">Cek Temuan</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {PERMOHONAN.map((p) => (
              <tr key={p.no} className="hover:bg-brand-soft/40">
                <td className="px-3 py-3.5 font-mono font-bold text-brand">{p.no}</td>
                <td className="px-3 py-3.5 font-bold text-ink">{p.nama}</td>
                <td className="px-3 py-3.5 text-muted">{p.jenis}</td>
                <td className="px-3 py-3.5 text-muted">{p.sla}</td>
                <td className="px-3 py-3.5"><StatusBadge label={p.cek} tone={p.cek.startsWith("Bebas") ? "success" : "danger"} /></td>
                <td className="px-3 py-3.5"><StatusBadge label={p.status} tone={p.status === "Disetujui" ? "success" : p.status === "Ditahan" ? "danger" : "warning"} /></td>
                <td className="px-3 py-3.5 text-right">
                  <BButton size="sm" variant="secondary" onClick={() => toast.success(`Detail ${p.no} dibuka (preview)`)}>
                    Tinjau
                  </BButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
