import { ArrowUpRight } from "lucide-react";
import { APLIKASI } from "@/constants/aplikasi";

/** Tombol ke aplikasi Besti-Konsel, atau keterangan bila alamatnya belum diatur. */
export function TautanBesti({ path, label }: { path: string; label: string }) {
  const url = APLIKASI["Besti-Konsel"].url;
  if (!url) {
    return (
      <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
        Alamat aplikasi Besti-Konsel belum diatur di portal ini. Untuk sementara, hubungi
        Inspektorat Daerah.
      </p>
    );
  }
  return (
    <a
      href={`${url.replace(/\/$/, "")}${path}`}
      className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-ink hover:brightness-110"
    >
      {label} <ArrowUpRight size={16} />
    </a>
  );
}
