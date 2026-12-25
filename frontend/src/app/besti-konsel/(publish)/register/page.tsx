import { TautanBesti } from "@/components/skbt/TautanBesti";

export default function BestiRegisterPage() {
  return (
    <>
      <h1 className="text-xl font-extrabold tracking-tight">Pendaftaran pemohon non-ASN</h1>
      <p className="mt-2 text-sm text-muted">
        Untuk kepala desa, perangkat desa, dan pemohon lain yang tidak memiliki akun EGOV.
        Pendaftaran dilakukan di aplikasi Besti-Konsel dan perlu disetujui admin sebelum akun bisa
        dipakai.
      </p>
      <p className="mb-6 mt-3 text-sm text-muted">
        Akun ini hanya untuk mengajukan SKBT, tidak untuk e-Aurel atau SIPATUH.
      </p>
      <TautanBesti path="/register" label="Daftar di Besti-Konsel" />
    </>
  );
}
