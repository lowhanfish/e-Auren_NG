import { StatusBadge } from "@/components/items/UIPrimitives";

const MODULES = [
  { code: "MCSP KPK", desc: "Monitoring Center for Prevention — skor pencegahan korupsi daerah", val: "86,4" },
  { code: "SPI KPK", desc: "Survei Penilaian Integritas tahun berjalan", val: "78,9" },
  { code: "UPG", desc: "Unit Pengendalian Gratifikasi & pelaporan hadiah", val: "14 Laporan" },
  { code: "SAKIP", desc: "Evaluasi Akuntabilitas Kinerja Instansi Pemerintah", val: "BB" },
  { code: "SPIP", desc: "Maturitas Sistem Pengendalian Intern Pemerintah", val: "Level 3" },
  { code: "Manajemen Risiko", desc: "Kematangan pengelolaan risiko OPD binaan", val: "Level 3" },
  { code: "Konsultasi OPD", desc: "Tanya jawab regulasi & asistensi tata kelola", val: "29 Tiket" },
  { code: "Logbook UKPBJ", desc: "Pencatatan kontak tidak resmi pengadaan", val: "Aktif" },
];

export default function PencegahanPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Pencegahan &amp; Integritas</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Instrumen Pencegahan Korupsi</h1>
        <p className="mt-1 text-xs text-muted">Seluruh modul pencegahan terintegrasi dalam satu ruang kerja Inspektorat.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((m) => (
          <div key={m.code} className="ea-card ea-card-hover p-5 space-y-2">
            <StatusBadge label={m.val} />
            <h2 className="pt-1 text-base font-bold text-ink">{m.code}</h2>
            <p className="text-xs leading-relaxed text-muted">{m.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
