import { cn } from "@/lib/utils";

export function UpRightArrowGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className={cn("inline-block size-[11px] shrink-0", className)}
    >
      <path
        d="M3.5 1.8H10.2V8.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M1.8 10.2L9.8 2.2"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export function RightArrowGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className={cn("inline-block size-[11px] shrink-0", className)}
    >
      <path
        d="M6.5 2.2L10.3 6L6.5 9.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M1.5 6H9.9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export function LeftArrowGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className={cn("inline-block size-[11px] shrink-0", className)}
    >
      <path
        d="M5.5 2.2L1.7 6L5.5 9.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M2.1 6H10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export function CheckGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className={cn("inline-block size-[11px] shrink-0", className)}
    >
      <path
        d="M2 6.3L4.8 9.1L10.2 3.1"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FilterBarsGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="currentColor"
      className={cn("inline-block size-4 shrink-0", className)}
    >
      <rect x="2" y="3.5" width="12" height="1.5" rx="0.75" />
      <rect x="4" y="7.25" width="8" height="1.5" rx="0.75" />
      <rect x="6" y="11" width="4" height="1.5" rx="0.75" />
    </svg>
  );
}

export function GridMatrixGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className={cn("inline-block size-[14px] shrink-0", className)}
    >
      <rect
        x="0.75"
        y="0.75"
        width="10.5"
        height="10.5"
        rx="0.9"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <path
        d="M3.45 1V11M6 1V11M8.55 1V11M1 3.45H11M1 6H11M1 8.55H11"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

export function DiamondCenterGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className={cn("inline-block size-[20px] shrink-0", className)}
    >
      <path
        d="M10 2.2L17.8 10L10 17.8L2.2 10L10 2.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      <path
        d="M10 6.5L13.5 10L10 13.5L6.5 10L10 6.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ConcentricCirclesGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className={cn("inline-block size-[20px] shrink-0", className)}
    >
      <circle
        cx="10"
        cy="10"
        r="6.7"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <circle
        cx="10"
        cy="10"
        r="3.5"
        stroke="currentColor"
        strokeWidth="1.55"
      />
    </svg>
  );
}

export function TripleBarsGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className={cn("inline-block size-[20px] shrink-0", className)}
    >
      <path
        d="M4.2 6.2H15.8M4.2 10H15.8M4.2 13.8H15.8"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export function HorizontalSlidersGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className={cn("inline-block size-[18px] shrink-0", className)}
    >
      <path
        d="M3 6.5H17M3 13.5H17"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle
        cx="7"
        cy="6.5"
        r="2.1"
        fill="white"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle
        cx="13"
        cy="13.5"
        r="2.1"
        fill="white"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}
