import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "./providers";

// Huruf yang sama dengan SIPATUH dan Besti-Konsel
const geistSans = localFont({ src: "./fonts/geist-latin.woff2", variable: "--font-geist-sans" });
const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "e-Aurel · Portal Pengawasan Terpadu Inspektorat Daerah Kab. Konawe Selatan",
  description:
    "Portal Inspektorat Daerah Kabupaten Konawe Selatan untuk e-Aurel, SIPATUH, dan Besti-Konsel.",
  icons: {
    icon: "/images/konawe-selatan.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="light"
      data-palette="inspektorat"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased min-h-screen bg-canvas text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
