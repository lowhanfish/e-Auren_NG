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
        <h1 className="text-2xl font-semibold tracking-tight">Pengajuan SKBT</h1>
        <p className="mt-1 text-sm text-muted">
          Surat Keterangan Bebas Temuan, misalnya untuk kenaikan pangkat, promosi, atau akhir masa
          jabatan.
        </p>
      </div>
      <section className="ea-card p-5 sm:p-6">
        <h2 className="text-base font-semibold">Tahapannya</h2>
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
