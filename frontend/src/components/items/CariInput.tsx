import type { ComponentProps } from "react";
import { Search } from "lucide-react";
import { inputCls } from "./FormField";

export function CariInput({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <div className={`relative w-full ${className}`}>
      <Search
        aria-hidden
        size={15}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
      />
      <input type="search" className={`${inputCls} !pl-10`} {...props} />
    </div>
  );
}
