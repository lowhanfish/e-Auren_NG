import { CekSkbt } from "@/components/skbt/CekSkbt";

export default function BestiVerifikasiPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Cek keaslian SKBT</h1>
      <p className="mb-8 mt-2 text-muted">
        Surat Keterangan Bebas Temuan yang diterbitkan Inspektorat Daerah memiliki kode QR dan kode
        verifikasi. Hasilnya diambil langsung dari Besti-Konsel.
      </p>
      <div className="ea-card p-5 sm:p-6">
        <CekSkbt />
      </div>
    </>
  );
}
