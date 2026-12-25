import { TautanBesti } from "@/components/skbt/TautanBesti";

const LANGKAH = [
  "Isi keperluan dan lengkapi data pemohon di Besti-Konsel.",
  "Sistem memeriksa catatan temuan atas nama Anda dan unit kerja.",
  "Inspektorat meninjau permohonan secara berjenjang.",
  "Surat terbit sebagai PDF dengan kode QR yang bisa diperiksa siapa saja.",
];

export default function BestiPengajuanPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand">Layanan SKBT</p>
        <h1 className="mt-1 text-2xl font-black tracking-[-0.04em]">Pengajuan SKBT</h1>
        <p className="mt-1 text-xs text-muted">
          Surat Keterangan Bebas Temuan, misalnya untuk kenaikan pangkat, promosi, atau akhir masa
          jabatan.
        </p>
      </div>
      <section className="ea-card p-5 sm:p-6">
        <h2 className="text-lg font-extrabold tracking-tight">Tahapannya</h2>
        <ol className="mb-6 mt-3 list-decimal space-y-2 pl-5 text-sm marker:text-muted">
          {LANGKAH.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ol>
        <TautanBesti path="/login" label="Ajukan di Besti-Konsel" />
      </section>
    </div>
  );
}
