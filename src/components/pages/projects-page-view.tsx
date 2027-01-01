"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImpressionLogo } from "@/components/shared/impression-logo";
import { WorkspaceShell } from "@/components/shared/workspace-shell";
import {
  CheckGlyph,
  ConcentricCirclesGlyph,
  DiamondCenterGlyph,
  FilterBarsGlyph,
  GridMatrixGlyph,
  RightArrowGlyph,
  TripleBarsGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import { type ProjectSummary, type SignalLevel } from "@/lib/mock-data";
import { useProjectStore } from "@/lib/project-store";
import { cn } from "@/lib/utils";

type FilterTab = "all" | "collecting" | "moderate" | "strong";

function getSignalBadgeClasses(signal: SignalLevel, mobile = false) {
  if (signal === "Strong Signal") {
    return mobile
      ? "bg-[#d8f36a] text-[#0e1116]"
      : "bg-[#dff3ea] text-[#0f7b55]";
  }
  if (signal === "Moderate Signal") {
    return mobile
      ? "bg-[#e7dffa] text-[#0e1116]"
      : "bg-[#efede7] text-[#4a515c]";
  }
  return mobile
    ? "bg-[#f5f4f0] text-[#0e1116]"
    : "bg-[#efede7] text-[#4a515c]";
}

function getMobileBadgeText(signal: SignalLevel) {
  if (signal === "Strong Signal") return "Strong signal";
  if (signal === "Moderate Signal") return "Moderate signal";
  return "Collecting";
}

export default function ProjectsPage() {
  const { projects } = useProjectStore();
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [sortByScore, setSortByScore] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalProjectsCount = projects.length;
  const totalImpressionsCount = projects.reduce(
    (sum, p) => sum + p.totalImpressions,
    0
  );
  const totalVerifiedCount = projects.reduce(
    (sum, p) => sum + p.verifiedImpressions,
    0
  );
  const collectingCount = projects.filter(
    (p) => p.signal === "Collecting"
  ).length;
  const moderateCount = projects.filter(
    (p) => p.signal === "Moderate Signal"
  ).length;
  const strongCount = projects.filter(
    (p) => p.signal === "Strong Signal"
  ).length;

  const filteredProjects = projects.filter((project) => {
    if (activeTab === "collecting") return project.signal === "Collecting";
    if (activeTab === "moderate") return project.signal === "Moderate Signal";
    if (activeTab === "strong") return project.signal === "Strong Signal";
    return true;
  });

  const sortedProjects: ProjectSummary[] = sortByScore
    ? [...filteredProjects].sort((a, b) => b.overallScore - a.overallScore)
    : filteredProjects;

  const handleCopy = (project: ProjectSummary) => {
    const shareUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/review/${project.slug}/bridge`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedId(project.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === project.id ? null : prev));
    }, 1800);
  };

  const mobileHeader = (
    <div className="relative z-50">
      <div className="flex h-[84px] items-center justify-between px-6">
        <ImpressionLogo href="/" compact />
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={cn(
            "inline-flex size-[44px] items-center justify-center rounded-[10px] transition-colors",
            mobileMenuOpen
              ? "bg-[#0e1116] text-white"
              : "border border-[#e4e2db] bg-white text-[#0e1116]"
          )}
        >
          {mobileMenuOpen ? (
            <X className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-x-0 bottom-0 top-[84px] z-40 bg-[#0e1116]/45"
          />
          <div className="absolute inset-x-0 top-[84px] z-50 rounded-b-[20px] bg-[#f5f4f0] px-6 pb-5 pt-1 shadow-lg">
            <div className="flex items-center gap-3 rounded-[10px] bg-white p-3">
              <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#efede7] text-[15px] font-semibold text-[#0e1116]">
                G
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#0e1116]">
                  Personal workspace
                </p>
                <p className="text-[12px] text-[#4a515c]">
                  Connected with Google
                </p>
              </div>
            </div>

            <div className="mt-3 divide-y divide-[#e4e2db]">
              <Link
                href="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>Manage Google account</span>
                <UpRightArrowGlyph className="size-[11px]" />
              </Link>
              <Link
                href="/welcome"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>Help &amp; documentation</span>
                <UpRightArrowGlyph className="size-[11px]" />
              </Link>
              <Link
                href="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>Sign out</span>
                <RightArrowGlyph className="size-[11px]" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <WorkspaceShell activeNav="projects" mobileHeader={mobileHeader}>
      <div className="mx-auto max-w-[1216px] px-6 py-4 sm:px-10 lg:px-8 lg:pt-8 lg:pb-0 xl:pl-[48px] xl:pr-[56px]">
        <div className="lg:hidden">
          <p className="text-[10px] font-semibold leading-[1.35] text-[#4a515c]">
            YOUR WORK, IN FOCUS
          </p>
          <h1 className="mt-2 text-[36px] font-semibold leading-[1.2] text-[#0e1116]">
            Projects
          </h1>
          <p className="mt-2 text-[13px] font-normal leading-[1.35] text-[#4a515c]">
            {totalProjectsCount} projects &middot; {totalImpressionsCount} total /{" "}
            {totalVerifiedCount} verified
          </p>

          <Button variant="accent" asChild className="mt-5 h-[46px] w-full">
            <Link href="/projects/new">+&nbsp;&nbsp;New project</Link>
          </Button>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {[
              { key: "all" as const, label: `All ${totalProjectsCount}` },
              { key: "collecting" as const, label: `Collecting ${collectingCount}` },
              { key: "moderate" as const, label: `Moderate ${moderateCount}` },
              { key: "strong" as const, label: `Strong ${strongCount}` },
            ].map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setActiveTab(chip.key)}
                className={cn(
                  "h-[25px] rounded-[12px] px-3 text-[10px] font-medium leading-[1.35] transition-colors cursor-pointer",
                  activeTab === chip.key
                    ? "bg-[#0e1116] text-white"
                    : "bg-white text-[#0e1116]"
                )}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <p className="mt-6 text-[10px] font-semibold leading-[1.35] text-[#4a515c]">
            RECENTLY ACTIVE
          </p>

          <div className="mt-3 space-y-3">
            {sortedProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}/analytics`}
                className="block rounded-[14px] bg-white p-4 transition-colors hover:bg-white/90"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-semibold leading-[1.35] text-[#0e1116]">
                      {project.name}
                    </h2>
                    <p className="mt-0.5 text-[10px] font-normal leading-[1.35] text-[#4a515c]">
                      {project.domain}
                    </p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-[#4a515c] mt-1" />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex h-[25px] items-center rounded-[12px] px-2.5 text-[10px] font-medium leading-[1.35]",
                      getSignalBadgeClasses(project.signal, true)
                    )}
                  >
                    {getMobileBadgeText(project.signal)}
                  </span>
                  <p className="text-[10px] font-medium leading-[1.35] text-[#4a515c]">
                    {project.totalImpressions} total /{" "}
                    {project.verifiedImpressions} verified &middot;{" "}
                    {project.totalImpressions > 0 ? project.overallScore : "—"}
                    /5 &middot; {project.round}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <p className="mt-5 text-[12px] font-normal leading-[1.35] text-[#4a515c]">
            Verified counts are part of the total.
          </p>
        </div>

        <div className="hidden lg:block">
          <p className="text-[11px] font-medium leading-[1.35] text-[#4a515c]">
            WORKSPACE / PROJECTS
          </p>

          <div className="mt-[31px] flex items-start justify-between gap-6">
            <div>
              <h1 className="text-[42px] font-semibold leading-[1.35] text-[#0e1116]">
                Project ratings.
                <br />
                Transparent counts.
              </h1>
              <p className="mt-[11px] text-[14px] font-normal leading-[1.35] text-[#4a515c]">
                {totalProjectsCount} projects / {totalImpressionsCount} total
                impressions / {totalVerifiedCount} verified
              </p>
            </div>

            <Button variant="accent" asChild className="mt-[20px] h-[44px] w-[176px]">
              <Link href="/projects/new">+ New project</Link>
            </Button>
          </div>

          <div className="mt-[29px] grid grid-cols-[1fr_1px_1fr] items-center gap-8 rounded-[16px] bg-[#0e1116] px-7 py-6 text-white">
            <div className="flex items-center gap-8">
              <div>
                <p className="text-[11px] font-semibold leading-[1.35] text-[#d8f36a]">
                  WORKSPACE IMPRESSIONS
                </p>
                <p className="mt-1 text-[57px] font-semibold leading-[1.15]">
                  {totalImpressionsCount}
                </p>
              </div>
              <div className="pt-5 text-[16px] font-normal leading-[1.35] text-white">
                <p>total impressions</p>
                <p>{totalVerifiedCount} verified</p>
              </div>
            </div>

            <div className="h-[92px] w-px bg-[#4a515c]" />

            <div>
              <p className="text-[23px] font-medium leading-[1.35] text-white">
                Track improvement across rounds.
              </p>
              <p className="mt-2 text-[14px] font-normal leading-[1.35] text-[#d8f36a]">
                Share one link. Compare five ratings. Keep each round&rsquo;s
                results.
              </p>
            </div>
          </div>

          <div className="mt-[42px] flex items-center justify-between pb-2">
            <div className="flex items-center gap-8">
              {[
                { key: "all" as const, label: `All projects  ${totalProjectsCount}` },
                { key: "collecting" as const, label: `Collecting ${collectingCount}` },
                { key: "moderate" as const, label: `Moderate ${moderateCount}` },
                { key: "strong" as const, label: `Strong ${strongCount}` },
              ].map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      "relative pb-2.5 text-[13px] leading-[1.35] transition-colors cursor-pointer",
                      isActive
                        ? "text-[16px] font-semibold text-[#0e1116]"
                        : "font-normal text-[#0e1116] hover:opacity-70"
                    )}
                  >
                    {tab.label}
                    {isActive && (
                      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#0e1116]" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSortByScore((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-[5px] bg-white px-2.5 py-2 text-[12px] font-medium text-[#4a515c] hover:text-[#0e1116] cursor-pointer"
            >
              <FilterBarsGlyph className="size-4" />
              <span>{sortByScore ? "Top rated" : "Recently active"}</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-[1fr_135px_125px_165px_85px_150px] items-center px-5 py-2 text-[10px] font-semibold leading-[1.35] text-[#4a515c]">
            <span>PROJECT</span>
            <span>TOTAL / VERIFIED</span>
            <span>OVERALL</span>
            <span>SIGNAL</span>
            <span>ROUND</span>
            <span className="sr-only">ACTIONS</span>
          </div>

          <div className="space-y-[9px]">
            {sortedProjects.map((project) => (
              <div
                key={project.id}
                className="grid grid-cols-[1fr_135px_125px_165px_85px_150px] items-center rounded-[12px] bg-white px-4 py-3"
              >
                <Link
                  href={`/projects/${project.id}/analytics`}
                  className="flex items-center gap-4 min-w-0 group"
                >
                  <div
                    className={cn(
                      "flex size-[42px] shrink-0 items-center justify-center rounded-[10px] text-[#0e1116]",
                      project.symbolBg === "lime"
                        ? "bg-[#d8f36a]"
                        : "bg-[#e7dffa]"
                    )}
                  >
                    {project.symbol === "↗" ? (
                      <UpRightArrowGlyph className="size-[16px]" />
                    ) : project.symbol === "◈" ? (
                      <DiamondCenterGlyph className="size-[21px]" />
                    ) : project.symbol === "✓" ? (
                      <CheckGlyph className="size-[17px]" />
                    ) : project.symbol === "◎" ? (
                      <ConcentricCirclesGlyph className="size-[21px]" />
                    ) : project.symbol === "≡" ? (
                      <TripleBarsGlyph className="size-[20px]" />
                    ) : project.symbol === "▦" ? (
                      <GridMatrixGlyph className="size-[17px]" />
                    ) : (
                      project.symbol
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold leading-[1.35] text-[#0e1116] group-hover:underline">
                      {project.name}
                    </p>
                    <p className="truncate text-[11px] font-normal leading-[1.35] text-[#4a515c]">
                      {project.domain}
                    </p>
                  </div>
                </Link>

                <p className="text-[15px] font-semibold leading-[1.35] text-[#0e1116]">
                  {project.totalImpressions} / {project.verifiedImpressions}
                </p>

                <p className="text-[16px] font-semibold leading-[1.35] text-[#0e1116]">
                  {project.totalImpressions > 0
                    ? project.overallScore.toFixed(1)
                    : "—"}{" "}
                  / 5
                </p>

                <div>
                  <span
                    className={cn(
                      "inline-flex h-[27px] min-w-[140px] items-center rounded-[14px] px-3 text-[11px] font-medium leading-[1.35]",
                      getSignalBadgeClasses(project.signal)
                    )}
                  >
                    {project.signal}
                  </span>
                </div>

                <p className="text-[12px] font-medium leading-[1.35] text-[#4a515c]">
                  {project.round}
                </p>

                <div className="flex items-center justify-end gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleCopy(project)}
                    className="h-[44px] w-[104px]"
                  >
                    {copiedId === project.id ? (
                      <>
                        <Check className="size-3.5" />
                        Copied
                      </>
                    ) : (
                      "Copy link"
                    )}
                  </Button>
                  <Link
                    href={`/projects/${project.id}/analytics`}
                    aria-label={`Open ${project.name} analytics`}
                    className="inline-flex size-6 items-center justify-center text-[#0e1116] hover:opacity-70"
                  >
                    <UpRightArrowGlyph className="size-[11px]" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-[31px] text-[12px] font-normal leading-[1.35] text-[#4a515c]">
            Verified reviews are included in total impressions, not added to
            them.
          </p>
        </div>
      </div>
    </WorkspaceShell>
  );
}
