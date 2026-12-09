"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel: string;
  className?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  ariaLabel,
  className,
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-[26px] w-[48px] shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e1116]/40",
        checked ? "bg-[#0e1116]" : "bg-[#e4e2db]",
        className
      )}
    >
      <span
        className={cn(
          "pointer-events-none block size-[18px] rounded-full transition-transform",
          checked
            ? "translate-x-[26px] bg-[#d8f36a]"
            : "translate-x-[4px] bg-white"
        )}
      />
    </button>
  );
}
