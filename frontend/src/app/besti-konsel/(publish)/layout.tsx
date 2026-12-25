import type { ReactNode } from "react";
import { HalamanPublik } from "@/components/portal/HalamanPublik";

export default function BestiPublikLayout({ children }: { children: ReactNode }) {
  return (
    <HalamanPublik>
      <div className="ea-card p-7">{children}</div>
    </HalamanPublik>
  );
}
