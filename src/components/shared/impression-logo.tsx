import Link from "next/link";
import { cn } from "@/lib/utils";

interface ImpressionLogoProps {
  className?: string;
  href?: string;
  compact?: boolean;
  light?: boolean;
}

export function ImpressionLogo({
  className,
  href = "/",
  compact = false,
  light = false,
}: ImpressionLogoProps) {
  const barColor = light ? "bg-[#efede7]" : "bg-[#0e1116]";
  const textColor = light ? "text-[#efede7]" : "text-[#0e1116]";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e1116]/40 rounded-sm",
        textColor,
        className
      )}
    >
      <span
        className={cn(
          "relative block shrink-0",
          compact ? "h-[17px] w-[25px]" : "h-[19px] w-[28px]"
        )}
        aria-hidden="true"
      >
        <span
          className={cn(
            "absolute left-0 top-0 rounded-[2px]",
            compact ? "h-[4.4px] w-[19.5px]" : "h-[5px] w-[22px]",
            barColor
          )}
        />
        <span
          className={cn(
            "absolute rounded-[2px]",
            compact
              ? "left-[2.6px] top-[6.2px] h-[4.4px] w-[19.5px]"
              : "left-[3px] top-[7px] h-[5px] w-[22px]",
            barColor
          )}
        />
        <span
          className={cn(
            "absolute rounded-[2px]",
            compact
              ? "left-[5.2px] top-[12.4px] h-[4.4px] w-[19.5px]"
              : "left-[6px] top-[14px] h-[5px] w-[22px]",
            barColor
          )}
        />
      </span>
      <span
        className={cn(
          "font-semibold leading-[1.25] tracking-[-0.02em]",
          compact ? "text-[23px]" : "text-[26px]"
        )}
      >
        impression
      </span>
    </Link>
  );
}
