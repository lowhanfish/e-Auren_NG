import type { ReactNode } from "react";
import { PortalFooter, PortalHeader } from "@/components/portal/PortalHeader";

export default function BestiPublikLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <PortalHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12">{children}</main>
      <PortalFooter />
    </div>
  );
}
