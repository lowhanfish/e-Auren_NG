import type { UserRole } from "@/types/global";

export type NamaAplikasi = "e-Aurel" | "SIPATUH" | "Besti-Konsel";

/** SIPATUH dan Besti-Konsel adalah aplikasi tersendiri yang diteruskan lewat next.config.ts. */
export const BERANDA: Record<NamaAplikasi, string> = {
  "e-Aurel": "/eaurel/dashboard",
  SIPATUH: "/sipatuh/dashboard",
  "Besti-Konsel": "/besti-konsel/admin",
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
export function berandaUntuk(role: UserRole): string {
  return role === "ADMIN_MODUL" ? "/eaurel/administrasi" : BERANDA["e-Aurel"];
}

const ROMAWI = ["I", "II", "III", "IV", "V"];

export const IRBAN = ROMAWI.map((r, i) => ({ id: `irban-${i + 1}`, nama: `Irban ${r}` }));

export function namaIrban(id?: string | null): string {
  return IRBAN.find((i) => i.id === id)?.nama ?? id ?? "";
}
