import type { ApiResponse } from "@/types/global";
import { useAuthStore } from "@/store/useAuthStore";
import { ApiError } from "./api_error";
import { fetchSecure } from "./api_secure";

/** `isMock` bernilai true bila data berasal dari contoh lokal, bukan backend. */
export interface Sourced<T> {
  data: T;
  isMock: boolean;
}

function describeError(res: ApiResponse<unknown>): string {
  const details = (Array.isArray(res.errors) ? (res.errors as unknown[]) : [])
    .map((e) => {
      if (typeof e === "string") return e;
      const { field, message } = (e ?? {}) as { field?: string; message?: string };
      return [field, message].filter(Boolean).join(": ");
    })
    .filter(Boolean);
  const message = res.message || "Permintaan ditolak oleh server.";
  return details.length > 0 ? `${message} ${details.join("; ")}` : message;
}

/**
 * Memanggil backend dan memakai mock HANYA bila server tidak dapat dijangkau.
 * Penolakan dari server dilempar sebagai ApiError supaya data yang ditolak
 * tidak pernah tampil seolah-olah tersimpan.
 */
export async function fetchWithFallback<T>(
  path: string,
  init: RequestInit | undefined,
  fallback: () => T,
): Promise<Sourced<T>> {
  let res: ApiResponse<T>;
  try {
    res = await fetchSecure<T>(path, init);
  } catch (err) {
    // fetch() melempar TypeError untuk kegagalan jaringan
    if (err instanceof TypeError) return { data: fallback(), isMock: true };
    throw new ApiError("Respons server tidak dapat dibaca.", 0);
  }
  if (!res.success && res.statusCode === 401) useAuthStore.getState().sesiBerakhir();
  if (!res.success) throw new ApiError(describeError(res), res.statusCode);
  return { data: res.data, isMock: false };
}
