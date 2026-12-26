import type { NextConfig } from "next";

const API_URL = process.env.EAUREL_API_URL || "http://127.0.0.1:8000";
const SIPATUH_URL = process.env.SIPATUH_APP_URL || "http://127.0.0.1:3002";
const BESTI_URL = process.env.BESTI_APP_URL || "http://127.0.0.1:3004";

/** Meneruskan satu awalan alamat ke aplikasi Next.js lain yang memakai basePath yang sama. */
const teruskan = (awalan: string, url: string) => [
  { source: awalan, destination: `${url}${awalan}` },
  { source: `${awalan}/:path+`, destination: `${url}${awalan}/:path+` },
];

const nextConfig: NextConfig = {
  // Pengguna hanya melihat satu alamat; aplikasi lain dan semua API berada di baliknya
  rewrites: async () => ({
    beforeFiles: [
      { source: "/api/v1/:path*", destination: `${API_URL}/api/v1/:path*` },
      ...teruskan("/sipatuh", SIPATUH_URL),
      ...teruskan("/besti-konsel", BESTI_URL),
    ],
    afterFiles: [],
    fallback: [],
  }),
  // Kode QR pada SKBT yang terbit sebelum alamatnya disatukan
  redirects: async () => [
    {
      source: "/verifikasi/:kode",
      destination: "/besti-konsel/verifikasi/:kode",
      permanent: false,
    },
  ],
  // Tanda tangan elektronik dan analisis AI bisa lebih lama dari batas bawaan 30 detik
  experimental: { proxyTimeout: 120_000 },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
