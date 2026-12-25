"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PortalFooter, PortalHeader } from "@/components/portal/PortalHeader";
import { fetchPublic } from "@/lib/api";

interface Peraturan {
  id: string;
  nomor_peraturan: string;
  judul: string;
  jenis: string;
  tahun: number;
  ringkasan: string | null;
  file_url: string | null;
  status_berlaku: string;
}

export default function JdihPublikPage() {
  const [cari, setCari] = useState("");
  const { data, isPending, isError } = useQuery({
    queryKey: ["jdih-publik"],
    queryFn: async () => {
      const res = await fetchPublic<Peraturan[]>("/jdih?limit=200");
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });
  const q = cari.trim().toLowerCase();
  const items = (data ?? []).filter((p) =>
    `${p.nomor_peraturan} ${p.judul} ${p.jenis} ${p.tahun}`.toLowerCase().includes(q),
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <PortalHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12">
        <h1 className="text-2xl font-semibold tracking-tight">Peraturan pengawasan</h1>
        <p className="mt-2 text-muted">Dasar hukum yang dipakai Inspektorat Daerah.</p>
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          aria-label="Cari peraturan"
          placeholder="Cari nomor, judul, atau tahun"
          className="mb-4 mt-6 h-11 w-full max-w-md rounded-xl border border-line bg-surface px-3 text-base sm:text-sm"
        />
        {items.length === 0 && (
          <p className="py-8 text-sm text-muted">
            {isPending
              ? "Memuat data…"
              : isError
                ? "Daftar peraturan belum bisa dimuat. Coba lagi nanti."
                : q
                  ? "Tidak ada peraturan yang cocok."
                  : "Belum ada peraturan yang diunggah."}
          </p>
        )}
        <ul className="divide-y divide-line">
          {items.map((p) => (
            <li key={p.id} className="py-4">
              <p className="text-sm text-muted">
                {p.nomor_peraturan}
                {p.status_berlaku !== "Berlaku" && ` (${p.status_berlaku})`}
              </p>
              <h2 className="mt-0.5 font-medium">
                {p.file_url && /^https?:\/\//i.test(p.file_url) ? (
                  <a
                    href={p.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand hover:underline"
                  >
                    {p.judul}
                  </a>
                ) : (
                  p.judul
                )}
              </h2>
              {p.ringkasan && <p className="mt-1 text-sm text-muted">{p.ringkasan}</p>}
            </li>
          ))}
        </ul>
      </main>
      <PortalFooter />
    </div>
  );
}
