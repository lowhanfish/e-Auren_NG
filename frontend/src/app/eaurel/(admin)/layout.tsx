"use client";

import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { EAUREL_MENU } from "./_data/eaurelMenu";

export default function EAurelAdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell
      appName="e-Aurel"
      appSubtitle="Inspektorat Konawe Selatan"
      groups={EAUREL_MENU}
    >
      {children}
    </AppShell>
  );
}
