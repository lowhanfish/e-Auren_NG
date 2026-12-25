import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "e-Aurel · Portal Pengawasan Terpadu Inspektorat Daerah Kab. Konawe Selatan",
  description:
    "Portal Pengawasan Terpadu yang mengintegrasikan e-Aurel (e-Audit & Pencegahan), SIPATUH (LHP & TLHP), dan Besti-Konsel (SKBT Elektronik).",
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
    <html lang="id" data-theme="dark" data-palette="silver" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-canvas text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
