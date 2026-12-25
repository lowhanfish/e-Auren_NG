import { CekSkbt } from "@/components/skbt/CekSkbt";

export default function BestiVerifikasiPage() {
  return (
    <>
      <h1 className="text-xl font-extrabold tracking-tight">Cek keaslian SKBT</h1>
      <p className="mb-6 mt-2 text-sm text-muted">
        Surat Keterangan Bebas Temuan yang diterbitkan Inspektorat Daerah memiliki kode QR dan kode
        verifikasi. Hasilnya diambil langsung dari Besti-Konsel.
      </p>
      <CekSkbt />
    </>
  );
}
