import type { UserRole } from "@/types/global";

export type NamaAplikasi = "e-Aurel" | "SIPATUH" | "Besti-Konsel";

const INTERNAL: UserRole[] = ["SUPER_ADMIN", "ADMIN_IRBAN", "AUDITOR", "BUPATI"];

/** `url` adalah alamat aplikasi aslinya; kosong bila belum diatur di environment. */
export const APLIKASI: Record<
  NamaAplikasi,
  { beranda: string; keterangan: string; url: string; roles: UserRole[] }
> = {
  "e-Aurel": {
    beranda: "/eaurel/dashboard",
    keterangan: "Perencanaan dan pelaksanaan",
    url: "",
    roles: [...INTERNAL, "ADMIN_MODUL"],
  },
  SIPATUH: {
    beranda: "/sipatuh/dashboard",
    keterangan: "LHP dan tindak lanjut",
    url: process.env.NEXT_PUBLIC_SIPATUH_URL ?? "",
    roles: INTERNAL,
  },
  "Besti-Konsel": {
    beranda: "/besti-konsel/pengajuan",
    keterangan: "Surat bebas temuan",
    url: process.env.NEXT_PUBLIC_BESTI_URL ?? "",
    roles: [...INTERNAL, "PEMOHON_ASN", "PEMOHON_NON_ASN"],
  },
};

export const LABEL_PERAN: Record<UserRole, string> = {
  SUPER_ADMIN: "Inspektur / Administrator Utama",
  ADMIN_MODUL: "Administrator Modul",
  ADMIN_IRBAN: "Admin Irban",
  AUDITOR: "Auditor",
  BUPATI: "Bupati",
  PEMOHON_ASN: "Pemohon ASN",
  PEMOHON_NON_ASN: "Pemohon Non-ASN",
};

/** Administrator modul hanya mengurus pengguna, jadi berandanya halaman pengguna. */
export function berandaUntuk(aplikasi: NamaAplikasi, role: UserRole): string {
  return role === "ADMIN_MODUL" ? "/eaurel/administrasi" : APLIKASI[aplikasi].beranda;
}

const ROMAWI = ["I", "II", "III", "IV", "V"];

export const IRBAN = ROMAWI.map((r, i) => ({ id: `irban-${i + 1}`, nama: `Irban ${r}` }));

export function namaIrban(id?: string | null): string {
  return IRBAN.find((i) => i.id === id)?.nama ?? id ?? "";
}
