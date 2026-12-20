import Link from "next/link";
import { ImpressionLogo } from "@/components/shared/impression-logo";
import { cn } from "@/lib/utils";

interface BrandHeaderProps {
  rightLabel?: string;
  mobileRightLabel?: string;
  showWorkspaceLinks?: boolean;
  surface?: "stone" | "white";
  borderBottom?: boolean;
  fullWidthEdge?: boolean;
}

export function BrandHeader({
  rightLabel,
  mobileRightLabel,
  showWorkspaceLinks = false,
  surface = "stone",
  borderBottom = true,
  fullWidthEdge = false,
}: BrandHeaderProps) {
  return (
    <header
      className={cn(
        "w-full",
        surface === "white" ? "bg-white" : "bg-[#f5f4f0]",
        borderBottom && "border-b border-[#e4e2db]"
      )}
    >
      <div
        className={cn(
          "mx-auto flex items-center justify-between gap-4 px-6 py-6 sm:px-10",
          fullWidthEdge ? "w-full lg:px-10 lg:py-10" : "max-w-[1440px] lg:px-16 lg:py-9"
        )}
      >
        <ImpressionLogo href="/" compact className="md:hidden" />
        <ImpressionLogo href="/" className="hidden md:inline-flex" />

        {showWorkspaceLinks ? (
          <>
            {mobileRightLabel && (
              <p className="lg:hidden text-[10px] font-medium text-[#4a515c]">
                {mobileRightLabel}
              </p>
            )}
            <nav
              aria-label="Workspace breadcrumbs"
              className={cn(
                "items-center gap-4 text-[12px] font-medium text-[#4a515c] sm:gap-7 sm:text-[13px]",
                mobileRightLabel ? "hidden lg:flex" : "flex"
              )}
            >
              <Link href="/projects" className="hover:text-[#0e1116]">
                Projects
              </Link>
              <span className="text-[#e4e2db]">/</span>
              <Link
                href="/projects/lumen-banking/analytics"
                className="hover:text-[#0e1116]"
              >
                Insights
              </Link>
              <span className="text-[#e4e2db]">/</span>
              <Link href="/settings" className="hover:text-[#0e1116]">
                Workspace settings
              </Link>
            </nav>
          </>
        ) : rightLabel ? (
          <p
            className={cn(
              "text-[11px] text-[#4a515c]",
              fullWidthEdge
                ? "font-semibold"
                : "font-medium sm:text-[12px]"
            )}
          >
            {rightLabel}
          </p>
        ) : null}
      </div>
    </header>
  );
}
