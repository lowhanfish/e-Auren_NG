import type { ApiResponse } from "@/types/global";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

/**
 * fetch ke API. Bila backend mati, server Next.js yang meneruskan permintaan menjawab galat
 * tanpa JSON; itu disamakan dengan gagal jaringan (TypeError) supaya ditangani di satu tempat.
 */
export async function panggilApi(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${API_BASE_URL}${path}`, init);
  if (res.status >= 500 && !res.headers.get("content-type")?.includes("json")) {
    throw new TypeError("Server tidak terjangkau.");
  }
  return res;
}

export async function fetchPublic<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiResponse<T>> {
  const res = await panggilApi(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  return (await res.json()) as ApiResponse<T>;
}
