export type ThemeMode = "light" | "dark";
export type ThemePalette = "silver" | "blue" | "gold" | "amber" | "green" | "maroon";

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN_MODUL"
  | "ADMIN_IRBAN"
  | "AUDITOR"
  | "BUPATI"
  | "PEMOHON_ASN"
  | "PEMOHON_NON_ASN";

export interface UserProfile {
  id: string;
  username: string;
  nip?: string;
  fullName: string;
  jabatan: string;
  unitKerja: string;
  role: UserRole;
  irbanId?: string | null;
  irbanName?: string | null;
  source: "EGOV" | "LOCAL_BESTI";
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: PaginationMeta;
  errors?: string[];
}

export interface OptionItem {
  value: string;
  label: string;
}
