"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, Copy, Link2, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkspaceShell } from "@/components/shared/workspace-shell";
import {
  HorizontalSlidersGlyph,
  LeftArrowGlyph,
  RightArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import {
  LUMEN_NOTES,
  LUMEN_PILLARS,
  LUMEN_TAGS,
  NORTHWIND_CLAIMS,
  NORTHWIND_NOTES,
  NORTHWIND_PILLARS,
  NORTHWIND_TAGS,
  QUOTABLE_CLAIMS,
  TASKWELL_NOTES,
  TASKWELL_PILLARS,
  TASKWELL_TAGS,
} from "@/lib/mock-data";
import {
  buildClaimsForRound,
  formatRoundCode,
  formatRoundLabel,
  startProjectNewRound,
  toggleFlaggedNoteInStore,
  useProjectStore,
  useStoredProject,
  type RoundSnapshot,
  type StoredProject,
} from "@/lib/project-store";
import { cn } from "@/lib/utils";

export type AnalyticsState =
  | "empty"
  | "early"
  | "moderate"
  | "strong"
  | "new-round"
  | "unreachable";

type NoteFilter = "All" | "Mobile" | "Desktop" | "Below 4★";

function deriveStateFromTotal(
  total: number,
  roundNumber: number
): AnalyticsState {
  if (total === 0) {
    return roundNumber > 1 ? "new-round" : "empty";
  }
  if (total < 10) return "early";
  if (total < 30) return "moderate";
  return "strong";
}

function getPreviewRoundSnapshot(
  state: AnalyticsState,
  roundNumber: number
): RoundSnapshot {
  if (state === "early") {
    return {
      roundNumber,
      totalImpressions: 7,
      verifiedImpressions: 4,
      approvedCount: 5,
      overallScore: 3.9,
      approvalRate: 71,
      daysCollecting: 3,
      linkVisits: 38,
      projectOpened: 22,
      pillars: TASKWELL_PILLARS,
      tags: TASKWELL_TAGS,
      notes: TASKWELL_NOTES,
      claims: [],
      desktopCount: 4,
      desktopResponsiveness: 3.8,
      mobileCount: 3,
      mobileResponsiveness: 3.3,
      uxDesktopScore: 4.0,
      uxMobileScore: 3.7,
      speedScore: 85,
    };
  }
  if (state === "moderate") {
    return {
      roundNumber,
      totalImpressions: 18,
      verifiedImpressions: 14,
      approvedCount: 15,
      overallScore: 4.3,
      approvalRate: 83,
      daysCollecting: 9,
      linkVisits: 64,
      projectOpened: 41,
      pillars: NORTHWIND_PILLARS,
      tags: NORTHWIND_TAGS,
      notes: NORTHWIND_NOTES,
      claims: NORTHWIND_CLAIMS,
      desktopCount: 11,
      desktopResponsiveness: 4.2,
      mobileCount: 7,
      mobileResponsiveness: 3.6,
      uxDesktopScore: 4.3,
      uxMobileScore: 3.9,
      speedScore: 89,
    };
  }
  return {
    roundNumber,
    totalImpressions: 42,
    verifiedImpressions: 34,
    approvedCount: 37,
    overallScore: 4.5,
    approvalRate: 88,
    daysCollecting: 12,
    linkVisits: 168,
    projectOpened: 121,
    pillars: LUMEN_PILLARS,
    tags: LUMEN_TAGS,
    notes: LUMEN_NOTES,
    claims: QUOTABLE_CLAIMS,
    desktopCount: 23,
    desktopResponsiveness: 4.5,
    mobileCount: 19,
    mobileResponsiveness: 3.9,
    uxDesktopScore: 4.5,
    uxMobileScore: 4.3,
    speedScore: 92,
  };
}

function ProjectAnalyticsContent({
  params,
  initialState,
}: {
  params: Promise<{ id: string }>;
  initialState?: AnalyticsState;
}) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state") as AnalyticsState | null;
  const project = useStoredProject(id);

  const currentRound = project.rounds[project.currentRoundNumber];
  const currentTotal = currentRound?.totalImpressions ?? project.totalImpressions;

  const isPreviewNewRound =
    (initialState === "new-round" || stateParam === "new-round") &&
    currentTotal > 0;
  const hasExplicitRouteState = Boolean(initialState || stateParam);

  const defaultState: AnalyticsState =
    initialState ??
    stateParam ??
    (id === "no-impressions"
      ? "empty"
      : deriveStateFromTotal(currentTotal, project.currentRoundNumber));

  const initialRoundNumber = isPreviewNewRound
    ? project.currentRoundNumber + 1
    : project.currentRoundNumber;

  return (
    <ProjectAnalyticsInner
      key={`${project.id}-${defaultState}-${initialRoundNumber}`}
      project={project}
      defaultState={defaultState}
      initialRoundNumber={initialRoundNumber}
      isPreviewNewRound={isPreviewNewRound}
      hasExplicitRouteState={hasExplicitRouteState}
    />
  );
}

function ProjectAnalyticsInner({
  project,
  defaultState,
  initialRoundNumber,
  isPreviewNewRound,
  hasExplicitRouteState,
}: {
  project: StoredProject;
  defaultState: AnalyticsState;
  initialRoundNumber: number;
  isPreviewNewRound: boolean;
  hasExplicitRouteState: boolean;
}) {
  const router = useRouter();
  const store = useProjectStore();
  const [selectedRoundNumber, setSelectedRoundNumber] =
    useState<number>(initialRoundNumber);
  const [noteFilter, setNoteFilter] = useState<NoteFilter>("All");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [speedRan, setSpeedRan] = useState(false);
  const [linkCheckedRecently, setLinkCheckedRecently] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const highestRoundNumber = isPreviewNewRound
    ? project.currentRoundNumber + 1
    : project.currentRoundNumber;

  const roundNumbers = Array.from(
    { length: highestRoundNumber },
    (_, index) => index + 1
  );

  const storedViewedRound = project.rounds[selectedRoundNumber];

  let activeState: AnalyticsState;
  if (defaultState === "unreachable") {
    activeState = "unreachable";
  } else if (defaultState === "empty" && !storedViewedRound) {
    activeState = "empty";
  } else if (
    isPreviewNewRound &&
    selectedRoundNumber === highestRoundNumber
  ) {
    activeState = "new-round";
  } else if (
    (defaultState === "early" ||
      defaultState === "moderate" ||
      defaultState === "strong") &&
    selectedRoundNumber === project.currentRoundNumber &&
    deriveStateFromTotal(
      storedViewedRound?.totalImpressions ?? project.totalImpressions,
      selectedRoundNumber
    ) !== defaultState
  ) {
    activeState = defaultState;
  } else if (defaultState === "empty" && selectedRoundNumber === 1 && !project.rounds[1]?.totalImpressions) {
    activeState = "empty";
  } else if (defaultState === "empty") {
    activeState = "empty";
  } else if (storedViewedRound) {
    activeState = deriveStateFromTotal(
      storedViewedRound.totalImpressions,
      storedViewedRound.roundNumber
    );
  } else {
    activeState = defaultState;
  }

  const isEarly = activeState === "early";
  const isEmpty = activeState === "empty";
  const isModerate = activeState === "moderate";
  const isNewRound = activeState === "new-round";
  const isUnreachable = activeState === "unreachable";
  const isStrongOrUnreachable =
    activeState === "strong" || activeState === "unreachable";

  const activeRoundData: RoundSnapshot =
    isEmpty
      ? {
          roundNumber: 1,
          totalImpressions: 0,
          verifiedImpressions: 0,
          approvedCount: 0,
          overallScore: 0,
          approvalRate: 0,
          daysCollecting: 0,
          linkVisits: 0,
          projectOpened: 0,
          pillars: LUMEN_PILLARS.map((p) => ({
            ...p,
            score: 0,
            approval: 0,
          })),
          tags: [],
          notes: [],
          claims: [],
          desktopCount: 0,
          desktopResponsiveness: 0,
          mobileCount: 0,
          mobileResponsiveness: 0,
          uxDesktopScore: 0,
          uxMobileScore: 0,
          speedScore: null,
        }
      : isNewRound
        ? {
            roundNumber: selectedRoundNumber,
            totalImpressions: 0,
            verifiedImpressions: 0,
            approvedCount: 0,
            overallScore: 0,
            approvalRate: 0,
            daysCollecting: 0,
            linkVisits: 0,
            projectOpened: 0,
            pillars: [],
            tags: [],
            notes: [],
            claims: [],
            desktopCount: 0,
            desktopResponsiveness: 0,
            mobileCount: 0,
            mobileResponsiveness: 0,
            uxDesktopScore: 0,
            uxMobileScore: 0,
            speedScore: project.speedScore,
          }
        : storedViewedRound &&
            deriveStateFromTotal(
              storedViewedRound.totalImpressions,
              storedViewedRound.roundNumber
            ) === activeState
          ? storedViewedRound
          : isUnreachable &&
              storedViewedRound &&
              storedViewedRound.totalImpressions > 0
            ? storedViewedRound
            : getPreviewRoundSnapshot(activeState, selectedRoundNumber);

  const prevRoundNumber = Math.max(1, selectedRoundNumber - 1);
  const previousRoundData =
    selectedRoundNumber > 1
      ? project.rounds[prevRoundNumber] ??
        getPreviewRoundSnapshot("strong", prevRoundNumber)
      : undefined;

  const baselineRoundData =
    previousRoundData ??
    project.rounds[project.currentRoundNumber] ??
    getPreviewRoundSnapshot("moderate", prevRoundNumber);

  const publishedRoundNum = Math.min(
    project.publishedRoundNumber || prevRoundNumber,
    prevRoundNumber
  );
  const publishedRoundData =
    project.rounds[publishedRoundNum] ?? baselineRoundData;

  const total = activeRoundData.totalImpressions;
  const verified = activeRoundData.verifiedImpressions;
  const score = activeRoundData.overallScore;
  const approval = activeRoundData.approvalRate;
  const approvedCount = activeRoundData.approvedCount;
  const daysCollecting = activeRoundData.daysCollecting;

  const remainingToQuotes = Math.max(1, 10 - total);
  const remainingToStrong = Math.max(1, 30 - total);
  const visitConversionPct =
    activeRoundData.linkVisits > 0
      ? Math.round((total / activeRoundData.linkVisits) * 100)
      : 0;

  const showMultiRoundTabs =
    highestRoundNumber > 1 || isStrongOrUnreachable || isNewRound;

  const pillars = isNewRound
    ? baselineRoundData.pillars
    : activeRoundData.pillars;

  const notesList = activeRoundData.notes;
  const flaggedNotes = store.flaggedNoteIds[project.id] ?? [];

  const filteredNotes = notesList.filter((note) => {
    if (noteFilter === "Mobile") return note.device === "Mobile";
    if (noteFilter === "Desktop") return note.device === "Desktop";
    if (noteFilter === "Below 4★") return note.score < 4;
    return true;
  });

  const claimsList =
    activeRoundData.claims.length > 0
      ? activeRoundData.claims
      : buildClaimsForRound(activeRoundData, previousRoundData);

  const activeRoundLabel = formatRoundLabel(selectedRoundNumber);
  const prevRoundLabel = formatRoundLabel(prevRoundNumber);
  const publishedRoundLabel = formatRoundLabel(publishedRoundNum);

  const hasComparisonBaseline =
    Boolean(previousRoundData) &&
    (previousRoundData?.totalImpressions ?? 0) >= 10 &&
    total >= 10;

  const scoreDiff =
    hasComparisonBaseline && previousRoundData
      ? Number((score - previousRoundData.overallScore).toFixed(1))
      : null;

  const scoreDiffText =
    scoreDiff !== null
      ? `${scoreDiff >= 0 ? "+" : ""}${scoreDiff.toFixed(1)} vs ${formatRoundCode(prevRoundNumber)}`
      : "Strong signal";

  const shareReviewUrl = `${
    typeof window !== "undefined" ? window.location.origin : ""
  }/review/${project.slug}/bridge`;

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const displaySubtitle = isEmpty
    ? `${project.domain}  /  ${project.type}  /  Published today`
    : isNewRound
      ? `${project.domain}  /  ${project.type}  /  ${activeRoundLabel} started today`
      : `${project.domain}  /  ${project.type}  /  Collected over ${daysCollecting} ${daysCollecting === 1 ? "day" : "days"}`;

  const isViewingCurrentRound =
    selectedRoundNumber === highestRoundNumber || isPreviewNewRound;

  const roundContextTitle = isNewRound
    ? `${activeRoundLabel} · Current`
    : showMultiRoundTabs
      ? `${activeRoundLabel} · ${isViewingCurrentRound ? "Current" : "On record"}`
      : `${activeRoundLabel} · Current`;

  const showStartRoundButton = !isEmpty && !isNewRound;

  const handleStartNewRound = () => {
    const nextRoundNumber = startProjectNewRound(project.id);
    setSelectedRoundNumber(nextRoundNumber);
    setMobileMenuOpen(false);
    if (hasExplicitRouteState) {
      router.push(`/projects/${project.id}/analytics`);
    }
  };

  const earlyProgressPct = Math.min(100, Math.round((total / 10) * 100));
  const moderateProgressPct = Math.min(
    100,
    Math.max(5, Math.round(((total - 9) / 21) * 100))
  );

  const mobileCountNeeded = Math.max(0, 10 - activeRoundData.mobileCount);
  const mobileRespUnlocked = activeRoundData.mobileCount >= 10;
  const deviceRespGap = Number(
    (
      activeRoundData.desktopResponsiveness -
      activeRoundData.mobileResponsiveness
    ).toFixed(1)
  );

  const mobileHeader = (
    <div className="relative z-50">
      <div className="flex h-[84px] items-center justify-between px-4">
        <div className="flex items-center gap-1">
          <Link
            href="/projects"
            aria-label="Back to projects"
            className="inline-flex size-[44px] items-center justify-center text-[#0e1116]"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <span className="text-[16px] font-semibold text-[#0e1116]">
            Project insights
          </span>
        </div>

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
          <div className="absolute inset-x-0 top-[84px] z-50 rounded-b-[20px] bg-[#f5f4f0] px-6 pb-5 pt-2 shadow-lg">
            <p className="text-[10px] font-semibold tracking-[0.04em] text-[#4a515c]">
              THIS PROJECT
            </p>

            {showStartRoundButton && (
              <button
                type="button"
                onClick={handleStartNewRound}
                className="mt-3 flex h-[46px] w-full items-center justify-center rounded-[10px] bg-[#d8f36a] px-4 text-[14px] font-semibold text-[#0e1116] cursor-pointer"
              >
                Start new round
              </button>
            )}

            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleCopy("mobile-menu-copy", shareReviewUrl)}
                className="flex h-[46px] items-center justify-center gap-2 rounded-[10px] border border-[#e4e2db] bg-white px-3 text-[13px] font-semibold text-[#0e1116] cursor-pointer"
              >
                {copiedKey === "mobile-menu-copy" ? (
                  <Check className="size-4" />
                ) : (
                  <Link2 className="size-4" />
                )}
                <span>
                  {copiedKey === "mobile-menu-copy"
                    ? "Link copied"
                    : "Copy review link"}
                </span>
              </button>
              <Link
                href={`/projects/${project.id}/settings`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[46px] items-center justify-center gap-2 rounded-[10px] border border-[#e4e2db] bg-white px-3 text-[13px] font-semibold text-[#0e1116]"
              >
                <HorizontalSlidersGlyph className="size-4" />
                <span>Project settings</span>
              </Link>
            </div>

            <div className="mt-3 divide-y divide-[#e4e2db]">
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>Open live project</span>
                <UpRightArrowGlyph className="size-[11px]" />
              </a>
              <Link
                href={`/proof/${project.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>View public results</span>
                <UpRightArrowGlyph className="size-[11px]" />
              </Link>
            </div>

            <div className="mt-2 flex items-center gap-3 rounded-[10px] bg-white p-3">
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

            <div className="mt-2 divide-y divide-[#e4e2db]">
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
    <WorkspaceShell activeNav="insights" mobileHeader={mobileHeader}>
      <div className="mx-auto max-w-[1216px] px-6 py-2 sm:px-10 lg:px-8 lg:pb-10 lg:pt-8 xl:pl-[48px] xl:pr-[56px]">
        <div className="space-y-6 pb-4 lg:hidden">
          <div>
            <h1 className="text-[30px] font-semibold leading-[1.2] text-[#0e1116]">
              {project.name}
            </h1>
            <p className="mt-2 text-[11px] font-normal text-[#4a515c]">
              {project.domain} &middot; {project.type}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {showMultiRoundTabs ? (
                <>
                  {roundNumbers.map((num) => {
                    const active = selectedRoundNumber === num;
                    const code = formatRoundCode(num);
                    const isCurrentChip = num === highestRoundNumber;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setSelectedRoundNumber(num)}
                        className={cn(
                          "h-[25px] rounded-[12px] px-2.5 text-[10px] font-medium",
                          active
                            ? "bg-[#0e1116] text-white"
                            : "bg-white text-[#0e1116]"
                        )}
                      >
                        {isCurrentChip ? `${code} · current` : code}
                      </button>
                    );
                  })}
                  <span
                    className={cn(
                      "inline-flex h-[25px] items-center rounded-[12px] px-2.5 text-[10px] font-medium",
                      isUnreachable
                        ? "bg-[#fdf2f0] text-[#be3a22]"
                        : isNewRound || isEarly
                          ? "bg-white text-[#0e1116]"
                          : isModerate
                            ? "bg-[#e7dffa] text-[#0e1116]"
                            : "bg-[#d8f36a] text-[#0e1116]"
                    )}
                  >
                    {isUnreachable
                      ? "Reviews paused"
                      : isNewRound || isEarly
                        ? "Collecting"
                        : isModerate
                          ? "Moderate signal"
                          : "Strong signal"}
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex h-[25px] items-center rounded-[12px] bg-[#0e1116] px-2.5 text-[10px] font-medium text-white">
                    {formatRoundCode(selectedRoundNumber)} &middot; current
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-[25px] items-center rounded-[12px] px-2.5 text-[10px] font-medium",
                      isModerate
                        ? "bg-[#e7dffa] text-[#0e1116]"
                        : isStrongOrUnreachable
                          ? "bg-[#d8f36a] text-[#0e1116]"
                          : "bg-white text-[#0e1116]"
                    )}
                  >
                    {isEmpty
                      ? "No reviews yet"
                      : isModerate
                        ? "Moderate signal"
                        : isStrongOrUnreachable
                          ? "Strong signal"
                          : "Collecting"}
                  </span>
                </>
              )}
            </div>
          </div>

          {isUnreachable && (
            <div className="space-y-3 rounded-[14px] border border-[#f5d0c8] bg-[#fdf2f0] p-4">
              <p className="text-[14px] font-semibold text-[#0e1116]">
                Reviewers can&rsquo;t open this project right now.
              </p>
              <p className="text-[12px] leading-[1.45] text-[#4a515c]">
                The live link stopped responding. Your {total} impressions and
                scores below are unchanged.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="accent"
                  onClick={() => setLinkCheckedRecently(true)}
                  className="h-[42px] text-[12px]"
                >
                  {linkCheckedRecently ? "Link checked" : "Check link"}
                </Button>
                <Button
                  variant="outline"
                  asChild
                  className="h-[42px] text-[12px]"
                >
                  <Link href={`/projects/${project.id}/settings`}>
                    Edit link
                  </Link>
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="rounded-[18px] bg-[#d8f36a] p-5 text-[#0e1116]">
              <p className="text-[10px] font-semibold">
                {isEarly
                  ? "EARLY AVERAGE / NOT A CONCLUSION"
                  : "OVERALL IMPRESSION"}
              </p>
              <div className="mt-2 flex items-baseline justify-between">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[60px] font-semibold leading-none">
                    {isEmpty || isNewRound ? "—" : score.toFixed(1)}
                  </span>
                  <span className="text-[20px] font-normal">/ 5</span>
                </div>
                <span className="text-[13px] font-semibold">
                  {isEmpty
                    ? "0 reviews"
                    : isNewRound
                      ? `${formatRoundCode(prevRoundNumber)}: ${baselineRoundData.overallScore.toFixed(1)} / 5`
                      : isEarly
                        ? `${remainingToQuotes} more to 10`
                        : isModerate
                          ? "Quotes unlocked"
                          : scoreDiffText}
                </span>
              </div>
              <p className="mt-3 text-[10px] font-normal">
                {isEmpty
                  ? "0 total · 0 verified · Published today"
                  : isNewRound
                    ? `0 total · ${activeRoundLabel} started today`
                    : `${total} total · ${verified} verified · ${daysCollecting} ${daysCollecting === 1 ? "day" : "days"}`}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-[12px] bg-white p-3">
                <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                  {isEmpty || isNewRound
                    ? "—"
                    : isEarly
                      ? `${approvedCount}/${total}`
                      : `${approval}%`}
                </p>
                <p className="mt-2 text-[10px] text-[#4a515c]">
                  {isEarly ? "Rated 4 or 5" : "Approval"}
                </p>
              </div>
              <div className="rounded-[12px] bg-white p-3">
                <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                  {isEmpty || isNewRound ? "0/0" : `${verified}/${total}`}
                </p>
                <p className="mt-2 text-[10px] text-[#4a515c]">Verified</p>
              </div>
              <div className="rounded-[12px] bg-white p-3">
                <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                  {isEmpty || isNewRound ? 0 : total}
                </p>
                <p className="mt-2 text-[10px] text-[#4a515c]">Total</p>
              </div>
            </div>
          </div>

          {(isEmpty || isEarly || isModerate || isNewRound) && (
            <div
              className={cn(
                "space-y-4 rounded-[14px] p-6",
                isEarly ? "bg-[#fcefd9]" : "bg-white"
              )}
            >
              <h2 className="text-[22px] font-semibold leading-[1.3] text-[#0e1116]">
                {isEmpty
                  ? "Your project is ready. Your first impression is next."
                  : isNewRound
                    ? `${activeRoundLabel} is open. ${prevRoundLabel} stays on record.`
                    : isEarly
                      ? "A first look, not a conclusion."
                      : `Ready to quote. ${remainingToStrong} more for a strong signal.`}
              </h2>
              <p className="text-[15px] leading-[1.45] text-[#0e1116]">
                {isEmpty
                  ? "Share the link. People explore the project, then rate five areas."
                  : isNewRound
                    ? `Same review link. New submissions now count towards ${activeRoundLabel}.`
                    : isEarly
                      ? `${total} of 10 impressions · Invite ${remainingToQuotes} more ${remainingToQuotes === 1 ? "reviewer" : "reviewers"} to unlock summary quotes.`
                      : "Your average is steady enough to share with its count."}
              </p>

              {isEarly && (
                <div className="flex gap-[5px]">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "h-[6px] flex-1 rounded-[3px]",
                        idx < Math.min(10, total)
                          ? "bg-[#a8590a]"
                          : "bg-white"
                      )}
                    />
                  ))}
                </div>
              )}

              {!isNewRound && (
                <p className="text-[13px] leading-[1.45] text-[#4a515c]">
                  {isEarly
                    ? "Small samples can shift quickly. Round and device comparisons stay hidden until both samples have at least 10."
                    : isModerate
                      ? "Quotes are active. Round comparisons unlock after a second round."
                      : "Scores and quotes appear automatically as reviews arrive."}
                </p>
              )}

              <div className="space-y-2.5">
                <Button
                  type="button"
                  variant="accent"
                  onClick={() => handleCopy("mobile-guidance-copy", shareReviewUrl)}
                  className="h-[48px] w-full"
                >
                  {copiedKey === "mobile-guidance-copy"
                    ? "Link copied"
                    : "Copy review link"}
                </Button>
                {(isEmpty || isNewRound) && (
                  <Button variant="outline" asChild className="h-[48px] w-full">
                    <Link href={`/review/${project.slug}`}>
                      Open review page
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="rounded-[16px] bg-white p-[18px]">
            <h2 className="text-[22px] font-semibold leading-[1.3] text-[#0e1116]">
              {isNewRound ? `Your ${prevRoundLabel} baseline` : "Compare the ratings"}
            </h2>
            <p className="mt-1.5 text-[11px] text-[#4a515c]">
              {isEmpty
                ? "Scores appear after the first submission"
                : isNewRound
                  ? `${activeRoundLabel} is compared with these once it reaches 10 impressions`
                  : isEarly
                    ? "Average score · how many rated 4 or 5"
                    : "Average score · approval rated 4 or 5"}
            </p>

            <div className="mt-5 space-y-4">
              {pillars.map((pillar) => (
                <div key={pillar.label} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-[#0e1116]">
                      {pillar.label}
                    </span>
                    <span className="text-[14px] font-semibold text-[#0e1116]">
                      {isEmpty ? "—" : pillar.score.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-[5px] flex-1 overflow-hidden rounded-[3px] bg-[#f5f4f0]">
                      {!isEmpty && (
                        <div
                          className={cn(
                            "h-full rounded-[3px]",
                            isNewRound || pillar.highlightLilac
                              ? "bg-[#e7dffa]"
                              : "bg-[#0e1116]"
                          )}
                          style={{ width: `${(pillar.score / 5) * 100}%` }}
                        />
                      )}
                    </div>
                    <span className="w-[34px] text-right text-[10px] text-[#4a515c]">
                      {isEmpty
                        ? "-"
                        : isEarly
                          ? pillar.deltaPercent.replace(" of ", "/")
                          : `${pillar.approval}%`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[16px] bg-[#e7dffa] p-[18px]">
            {isEmpty ? (
              <div className="space-y-3">
                <p className="text-[10px] font-semibold text-[#4a515c]">
                  AUTOMATED / SEPARATE FROM PEOPLE
                </p>
                <p className="text-[24px] font-semibold text-[#0e1116]">
                  {speedRan ? "92 / 100" : "Not tested"}
                </p>
                <p className="text-[12px] text-[#4a515c]">
                  Run a test to measure speed separately. It will not create a
                  human impression.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSpeedRan(true)}
                  className="h-[44px] w-full bg-white"
                >
                  {speedRan ? "Speed test queued" : "Run speed test"}
                </Button>
              </div>
            ) : isNewRound ? (
              <div className="space-y-3">
                <p className="text-[10px] font-semibold text-[#4a515c]">
                  STILL PUBLIC &middot; {publishedRoundLabel.toUpperCase()}
                </p>
                <p className="text-[28px] font-semibold text-[#0e1116]">
                  {publishedRoundData.overallScore.toFixed(1)} / 5
                </p>
                <p className="text-[12px] text-[#0e1116]">
                  {publishedRoundData.totalImpressions} total &middot;{" "}
                  {publishedRoundData.verifiedImpressions} verified
                </p>
                <p className="text-[12px] text-[#4a515c]">
                  Your public page stays on {publishedRoundLabel} until you
                  choose to publish the new round.
                </p>
                <Button variant="outline" asChild className="h-[44px] w-full bg-white">
                  <Link
                    href={`/proof/${project.slug}`}
                    className="inline-flex items-center justify-center gap-2"
                  >
                    <span>View public results</span>
                    <UpRightArrowGlyph className="size-[11px]" />
                  </Link>
                </Button>
              </div>
            ) : isEarly ? (
              <div className="space-y-2.5">
                <h2 className="text-[21px] font-semibold text-[#0e1116]">
                  Compare device scores.
                </h2>
                <p className="text-[12px] text-[#4a515c]">
                  Unlocks when desktop and mobile each have 10 reviews.
                </p>
                <p className="pt-2 text-[10px] text-[#4a515c]">
                  Automated speed: {activeRoundData.speedScore ?? project.speedScore ?? 92}/100 &middot;
                  sample, not a rating
                </p>
              </div>
            ) : (
              <div>
                <h2 className="text-[21px] font-semibold text-[#0e1116]">
                  Compare device scores.
                </h2>
                <p className="mt-1.5 text-[12px] text-[#4a515c]">
                  {!mobileRespUnlocked
                    ? `Mobile unlocks at 10 reviews (${mobileCountNeeded} more to go).`
                    : deviceRespGap >= 0
                      ? `Responsiveness is ${deviceRespGap.toFixed(1)} lower on mobile.`
                      : `Mobile scores ${Math.abs(deviceRespGap).toFixed(1)} higher than desktop.`}
                </p>

                <div className="mt-4 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#0e1116]">
                      <span>Desktop &middot; n={activeRoundData.desktopCount}</span>
                      <span className="text-[14px] font-semibold">
                        {activeRoundData.desktopCount > 0
                          ? activeRoundData.desktopResponsiveness.toFixed(1)
                          : "—"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-[7px] w-full overflow-hidden rounded-[4px] bg-white">
                      {activeRoundData.desktopCount > 0 && (
                        <div
                          className="h-full rounded-[4px] bg-[#0e1116]"
                          style={{
                            width: `${(activeRoundData.desktopResponsiveness / 5) * 100}%`,
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#0e1116]">
                      <span>Mobile &middot; n={activeRoundData.mobileCount}</span>
                      <span className="text-[14px] font-semibold">
                        {mobileRespUnlocked
                          ? activeRoundData.mobileResponsiveness.toFixed(1)
                          : "—"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-[7px] w-full overflow-hidden rounded-[4px] bg-white">
                      {mobileRespUnlocked && (
                        <div
                          className="h-full rounded-[4px] bg-[#0e1116]"
                          style={{
                            width: `${(activeRoundData.mobileResponsiveness / 5) * 100}%`,
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-[10px] text-[#4a515c]">
                  Automated speed: {activeRoundData.speedScore ?? project.speedScore ?? 92}/100 &middot;
                  sample, not a rating
                </p>
              </div>
            )}
          </div>

          {!isEmpty && !isNewRound && notesList.length > 0 && (
            <div className="space-y-3">
              <div>
                <h2 className="text-[22px] font-semibold text-[#0e1116]">
                  Optional reviewer notes.
                </h2>
                <p className="mt-1 text-[11px] text-[#4a515c]">
                  Signed-in reviews are marked verified
                </p>
              </div>

              {notesList.slice(0, 2).map((note) => (
                <div
                  key={note.id}
                  className="rounded-[12px] bg-white p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-[10px] text-[#4a515c]">
                    <span className="font-medium">
                      {note.device} &middot; {note.role}
                      {note.verified ? " · Verified" : ""}
                    </span>
                    <span className="text-[11px] font-semibold text-[#0e1116]">
                      {note.score}/5
                    </span>
                  </div>
                  <p className="text-[12px] font-medium text-[#0e1116]">
                    {note.positive}
                  </p>
                  <p className="text-[11px] text-[#4a515c]">
                    Improve: {note.improve}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-[18px] bg-[#0e1116] p-5 text-white space-y-4">
            <h2 className="text-[26px] font-semibold leading-[1.2]">
              Read-only results.
              <br />
              You control sharing.
            </h2>

            {isEmpty || isEarly || isNewRound ? (
              <>
                <p className="text-[16px] font-medium leading-[1.35]">
                  Quotes and the public page unlock at 10 impressions.
                </p>
                <p className="text-[11px] text-white/80">
                  {isEarly
                    ? `${remainingToQuotes} more to go`
                    : isNewRound
                      ? `${publishedRoundLabel} remains live on your public page`
                      : "Share your review link to collect the first rating"}
                </p>
              </>
            ) : (
              <>
                <p className="text-[16px] font-medium leading-[1.35]">
                  &ldquo;{approval}% of reviewers rated this project 4/5
                  or higher overall.&rdquo;
                </p>
                <p className="text-[11px] text-white/80">
                  {approvedCount} of {total} reviewers &middot; Round{" "}
                  {formatRoundCode(selectedRoundNumber)}
                </p>
                <div className="space-y-3 pt-1">
                  <Button
                    type="button"
                    variant="accent"
                    onClick={() =>
                      handleCopy(
                        "mobile-proof-link",
                        `${
                          typeof window !== "undefined"
                            ? window.location.origin
                            : ""
                        }/proof/${project.slug}`
                      )
                    }
                    className="h-[46px] w-full"
                  >
                    {copiedKey === "mobile-proof-link"
                      ? "Public link copied"
                      : "Share public proof"}
                  </Button>
                  <Button
                    variant="outline"
                    asChild
                    className="h-[44px] w-full bg-white"
                  >
                    <Link
                      href={`/proof/${project.slug}`}
                      className="inline-flex items-center justify-center gap-2"
                    >
                      <span>View public results</span>
                      <UpRightArrowGlyph className="size-[11px]" />
                    </Link>
                  </Button>
                </div>
              </>
            )}

            <p className="text-[10px] text-white/80">
              {isEmpty || isNewRound
                ? "0 link visits → 0 opened → 0 rated"
                : `${activeRoundData.linkVisits} link visits → ${activeRoundData.projectOpened} opened → ${total} rated`}
            </p>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="mb-5 flex items-center">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#4a515c] hover:text-[#0e1116]"
            >
              <LeftArrowGlyph className="size-[10px]" />
              <span>All projects</span>
            </Link>
          </div>

          <div className="flex flex-row items-start justify-between gap-5">
            <div>
              <h1 className="max-w-[380px] text-[44px] font-semibold leading-[1.12] text-[#0e1116]">
                {project.name}
              </h1>
              <p className="mt-[18px] text-[13px] font-normal text-[#4a515c]">
                {displaySubtitle}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              {showStartRoundButton && (
                <Button
                  type="button"
                  variant="accent"
                  onClick={handleStartNewRound}
                  className="h-[44px] w-[192px]"
                >
                  Start new round
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => handleCopy("share-top", shareReviewUrl)}
                aria-label="Copy share link"
                className="h-[44px] px-4"
              >
                {copiedKey === "share-top" ? (
                  <Check className="size-5" />
                ) : (
                  <Copy className="size-5" />
                )}
              </Button>
              <Button variant="outline" asChild className="h-[44px] px-4">
                <Link
                  href={`/projects/${project.id}/settings`}
                  aria-label="Project settings"
                >
                  <HorizontalSlidersGlyph className="size-5" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-white px-4 py-3">
            <span className="text-[14px] font-semibold text-[#0e1116]">
              {roundContextTitle}
            </span>

            <div className="flex flex-wrap items-center gap-3">
              {showMultiRoundTabs ? (
                <div className="flex items-center gap-2">
                  {roundNumbers.map((num) => {
                    const active = selectedRoundNumber === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setSelectedRoundNumber(num)}
                        className={cn(
                          "h-[32px] rounded-[8px] px-3 text-[12px] font-medium transition-colors cursor-pointer",
                          active
                            ? "bg-[#0e1116] text-white"
                            : "bg-[#f5f4f0] text-[#4a515c] hover:text-[#0e1116]"
                        )}
                      >
                        {formatRoundLabel(num)}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <span className="text-[12px] text-[#4a515c]">
                  First round &middot; no comparison yet
                </span>
              )}

              <span
                className={cn(
                  "text-[12px] font-medium",
                  isUnreachable ? "text-[#be3a22]" : "text-[#0f7b55]"
                )}
              >
                {isUnreachable ? "Reviews paused" : "Collecting impressions"}
              </span>
            </div>
          </div>

          {isUnreachable && (
            <div className="mt-4 flex flex-col gap-4 rounded-[12px] border border-[#f5d0c8] bg-[#fdf2f0] p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1.5">
                <p className="text-[15px] font-semibold text-[#0e1116]">
                  Reviewers can&rsquo;t open this project right now.
                </p>
                <p className="max-w-[600px] text-[13px] leading-[1.45] text-[#4a515c]">
                  The live link stopped responding, so new reviews are paused. Your{" "}
                  {total} impressions and all scores below are unchanged.
                </p>
                <p className="text-[11px] font-medium text-[#be3a22]">
                  {linkCheckedRecently
                    ? "Checked just now · still unreachable"
                    : "Last checked 12 minutes ago"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  type="button"
                  variant="accent"
                  onClick={() => setLinkCheckedRecently(true)}
                  className="h-[44px] px-5"
                >
                  {linkCheckedRecently ? "Link checked" : "Check link again"}
                </Button>
                <Button variant="outline" asChild className="h-[44px] px-5">
                  <Link href={`/projects/${project.id}/settings`}>
                    Edit project link
                  </Link>
                </Button>
              </div>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-[16px] bg-[#0e1116] p-6 text-white">
              <p className="text-[10px] font-semibold text-[#d8f36a]">
                OVERALL SCORE
              </p>
              <p className="mt-2 text-[49px] font-semibold leading-[1.2]">
                {isEmpty || isNewRound ? "— / 5" : `${score.toFixed(1)} / 5`}
              </p>
              <p className="mt-4 text-[12px] text-white">
                {isEmpty
                  ? "No ratings yet"
                  : isNewRound
                    ? `No ratings in ${activeRoundLabel} yet`
                    : isEarly || isModerate
                      ? `Based on ${total} ${total === 1 ? "impression" : "impressions"}`
                      : `Automated speed: ${activeRoundData.speedScore ?? project.speedScore ?? 92}/100 · sample`}
              </p>
              <p className="mt-3 text-[11px] font-medium text-[#d8f36a]">
                {isEmpty
                  ? "Zero responses is not a zero score"
                  : isNewRound
                    ? `${prevRoundLabel} finished at ${baselineRoundData.overallScore.toFixed(1)} / 5`
                    : isEarly
                      ? "Early average, not a conclusion"
                      : isModerate
                        ? "Quotes unlocked"
                        : scoreDiffText}
              </p>
            </div>

            <div className="rounded-[16px] bg-white p-6">
              <p className="text-[10px] font-semibold text-[#4a515c]">
                APPROVAL RATE
              </p>
              <p className="mt-2 text-[49px] font-semibold leading-[1.2] text-[#0e1116]">
                {isEmpty || isNewRound
                  ? "—"
                  : isEarly
                    ? `${approvedCount} of ${total}`
                    : `${approval}%`}
              </p>
              <p className="mt-4 text-[12px] text-[#4a515c]">
                {isEmpty || isNewRound
                  ? "Appears with the first rating"
                  : isEarly
                    ? "rated Overall 4 or 5"
                    : `${approvedCount} of ${total} rated Overall 4 or 5`}
              </p>
              {!isEmpty && (
                <p
                  className={cn(
                    "mt-3 text-[11px] font-medium",
                    isEarly || isNewRound ? "text-[#4a515c]" : "text-[#0f7b55]"
                  )}
                >
                  {isEarly
                    ? "Percentages start at 10"
                    : isNewRound
                      ? `${prevRoundLabel}: ${baselineRoundData.approvalRate}%`
                      : "Overall approval"}
                </p>
              )}
            </div>

            <div className="rounded-[16px] bg-white p-6">
              <p className="text-[10px] font-semibold text-[#4a515c]">
                TOTAL IMPRESSIONS
              </p>
              <p className="mt-2 text-[49px] font-semibold leading-[1.2] text-[#0e1116]">
                {isEmpty || isNewRound ? 0 : total}
              </p>
              <p className="mt-4 text-[12px] text-[#4a515c]">
                {isEmpty || isNewRound
                  ? "0 verified · included in total"
                  : `${verified} verified · included in total`}
              </p>
              <p
                className={cn(
                  "mt-3 text-[11px] font-medium",
                  isEmpty || isEarly || isNewRound
                    ? "text-[#4a515c]"
                    : isModerate
                      ? "text-[#a8590a]"
                      : "text-[#0f7b55]"
                )}
              >
                {isEmpty
                  ? "Collecting · 0 reviews"
                  : isEarly
                    ? `Collecting · ${remainingToQuotes} more to unlock quotes`
                    : isModerate
                      ? "Moderate Signal · 10–29 reviews"
                      : isNewRound
                        ? `${prevRoundLabel}: ${baselineRoundData.totalImpressions} ${baselineRoundData.totalImpressions === 1 ? "impression" : "impressions"}`
                        : "Strong Signal · 30+ reviews"}
              </p>
            </div>
          </div>

          {(isEmpty || isEarly || isModerate || isNewRound) && (
            <div className="mt-5 rounded-[16px] bg-white p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-[540px] space-y-2">
                  <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0e1116]">
                    {isEmpty ? (
                      <>
                        Your project is ready.
                        <br />
                        Your first impression is next.
                      </>
                    ) : isNewRound ? (
                      <>
                        {activeRoundLabel} is open.
                        <br />
                        {prevRoundLabel} stays on record.
                      </>
                    ) : isEarly ? (
                      "A first look, not a conclusion."
                    ) : (
                      `Ready to quote. ${remainingToStrong} more for a strong signal.`
                    )}
                  </h2>
                  <p className="text-[14px] leading-[1.45] text-[#4a515c]">
                    {isEmpty
                      ? "Share the link. People explore the project, then rate five areas."
                      : isNewRound
                        ? `Same review link. New submissions now count towards ${activeRoundLabel}.`
                        : isEarly
                          ? `Small samples can shift quickly. Invite ${remainingToQuotes} more ${remainingToQuotes === 1 ? "reviewer" : "reviewers"} to unlock summary quotes and comparisons.`
                          : "Your average is steady enough to share with its count. More reviews will firm up the detail."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Button
                    type="button"
                    variant="accent"
                    onClick={() => handleCopy("guidance-copy", shareReviewUrl)}
                    className="h-[48px] w-[168px]"
                  >
                    {copiedKey === "guidance-copy"
                      ? "Copied link"
                      : "Copy review link"}
                  </Button>
                  {(isEmpty || isNewRound) && (
                    <Button
                      variant="outline"
                      asChild
                      className="h-[48px] w-[168px]"
                    >
                      <Link href={`/review/${project.slug}`}>
                        Open review page
                      </Link>
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-2">
                  <div className="h-[6px] w-full overflow-hidden rounded-[3px] bg-[#efede7]">
                    {isEarly && (
                      <div
                        className="h-full rounded-[3px] bg-[#0e1116]"
                        style={{ width: `${earlyProgressPct}%` }}
                      />
                    )}
                    {isModerate && (
                      <div className="h-full w-full rounded-[3px] bg-[#a8590a]" />
                    )}
                  </div>
                  <p
                    className={cn(
                      "text-[12px]",
                      isEarly
                        ? "font-semibold text-[#0e1116]"
                        : "text-[#4a515c]"
                    )}
                  >
                    1&ndash;9&nbsp;&nbsp;Early average
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="h-[6px] w-full overflow-hidden rounded-[3px] bg-[#efede7]">
                    {isModerate && (
                      <div
                        className="h-full rounded-[3px] bg-[#a8590a]"
                        style={{ width: `${moderateProgressPct}%` }}
                      />
                    )}
                  </div>
                  <p
                    className={cn(
                      "text-[12px]",
                      isModerate
                        ? "font-semibold text-[#0e1116]"
                        : "text-[#4a515c]"
                    )}
                  >
                    10&ndash;29&nbsp;&nbsp;Quotes and summaries
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="h-[6px] w-full overflow-hidden rounded-[3px] bg-[#efede7]" />
                  <p className="text-[12px] text-[#4a515c]">
                    30+&nbsp;&nbsp;Strong signal
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 space-y-5">
            <h2 className="text-[25px] font-semibold text-[#0e1116]">
              Compare the ratings
            </h2>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_394px]">
              <div className="rounded-[16px] bg-white p-5 lg:p-6">
                <h3 className="text-[18px] font-semibold text-[#0e1116]">
                  {isNewRound
                    ? `Your ${prevRoundLabel} baseline`
                    : isEmpty || isEarly
                      ? "The ratings behind the average"
                      : "The details behind the score"}
                </h3>
                <p className="mt-1.5 text-[12px] text-[#4a515c]">
                  {isEmpty
                    ? "Scores appear after the first submission"
                    : isNewRound
                      ? `${activeRoundLabel} is compared with these once it reaches 10 impressions`
                      : isEarly
                        ? "Average score / number rating 4 or 5"
                        : "Average score / approval = share rating 4 or 5"}
                </p>

                <div className="mt-7 space-y-[32px]">
                  {pillars.map((pillar) => (
                    <div
                      key={pillar.label}
                      className={cn(
                        "flex flex-col gap-2 lg:grid lg:items-center lg:gap-3",
                        isStrongOrUnreachable && hasComparisonBaseline
                          ? "lg:grid-cols-[150px_184px_48px_48px_72px_1fr]"
                          : "lg:grid-cols-[150px_240px_48px_1fr]"
                      )}
                    >
                      <div className="flex items-center justify-between lg:contents">
                        <span className="text-[13px] font-medium text-[#0e1116]">
                          {pillar.label}
                        </span>
                        <span className="text-[15px] font-semibold text-[#0e1116] lg:hidden">
                          {isEmpty ? "—" : pillar.score.toFixed(1)}
                        </span>
                      </div>

                      <div className="h-[8px] w-full overflow-hidden rounded-[4px] bg-[#efede7]">
                        {!isEmpty && (
                          <div
                            className={cn(
                              "h-full rounded-[4px]",
                              isNewRound || pillar.highlightLilac
                                ? "bg-[#e7dffa]"
                                : "bg-[#d8f36a]"
                            )}
                            style={{ width: `${(pillar.score / 5) * 100}%` }}
                          />
                        )}
                      </div>

                      <span className="hidden text-[19px] font-semibold text-[#0e1116] lg:inline">
                        {isEmpty ? "—" : pillar.score.toFixed(1)}
                      </span>
                      <span className="hidden text-[12px] font-medium text-[#4a515c] lg:inline">
                        {isEmpty
                          ? "-"
                          : isEarly
                            ? pillar.deltaPercent
                            : `${pillar.approval}%`}
                      </span>
                      {isStrongOrUnreachable && hasComparisonBaseline && (
                        <>
                          <span className="hidden items-center gap-1 text-[11px] text-[#4a515c] lg:inline-flex">
                            <span>{pillar.previousScore.toFixed(1)}</span>
                            <RightArrowGlyph className="size-[9px]" />
                            <span>{pillar.score.toFixed(1)}</span>
                          </span>
                          <span className="hidden text-[11px] font-medium text-[#0f7b55] lg:inline">
                            {pillar.deltaPercent}
                          </span>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {isEmpty || isEarly ? (
                <div className="flex flex-col justify-between gap-6 rounded-[16px] bg-[#e7dffa] p-6">
                  <div>
                    <p className="text-[11px] font-semibold text-[#4a515c]">
                      AUTOMATED / SEPARATE FROM PEOPLE
                    </p>
                    <p className="mt-4 text-[30px] font-semibold leading-[1.1] text-[#0e1116]">
                      {isEmpty && !speedRan
                        ? "Not tested"
                        : `${activeRoundData.speedScore ?? project.speedScore ?? 92} / 100`}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-[18px] font-semibold text-[#0e1116]">
                      Automated speed
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.45] text-[#4a515c]">
                      {isEmpty
                        ? "Run a test to measure speed separately. It will not create a human impression."
                        : "Desktop test · 18 Jun 2026. Not part of the overall human rating."}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSpeedRan(true)}
                    className="h-[48px] w-full bg-white"
                  >
                    {isEmpty && !speedRan
                      ? "Run speed test"
                      : speedRan
                        ? "Speed test queued"
                        : "Run speed test again"}
                  </Button>
                </div>
              ) : isNewRound ? (
                <div className="flex flex-col justify-between gap-6 rounded-[16px] bg-[#e7dffa] p-6">
                  <div>
                    <p className="text-[11px] font-semibold text-[#4a515c]">
                      STILL PUBLIC
                    </p>
                    <p className="mt-2 text-[22px] font-semibold text-[#0e1116]">
                      {publishedRoundLabel}
                    </p>
                    <p className="mt-2 text-[46px] font-semibold leading-none text-[#0e1116]">
                      {publishedRoundData.overallScore.toFixed(1)} / 5
                    </p>
                    <p className="mt-3 text-[13px] text-[#0e1116]">
                      {publishedRoundData.totalImpressions} total &middot;{" "}
                      {publishedRoundData.verifiedImpressions} verified
                    </p>
                    <p className="mt-4 text-[13px] leading-[1.45] text-[#4a515c]">
                      Your public page stays on {publishedRoundLabel} until you
                      choose to publish the new round.
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    asChild
                    className="h-[48px] w-full bg-white"
                  >
                    <Link
                      href={`/proof/${project.slug}`}
                      className="inline-flex items-center justify-center gap-2"
                    >
                      <span>View public results</span>
                      <UpRightArrowGlyph className="size-[10px]" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col justify-between rounded-[16px] bg-[#e7dffa] p-5 lg:p-6">
                  <div>
                    <h3 className="text-[21px] font-semibold leading-[1.2] text-[#0e1116] lg:text-[25px]">
                      Compare scores
                      <br />
                      by device.
                    </h3>
                    <p className="mt-2 text-[12px] text-[#4a515c]">
                      Responsiveness &middot; mean score
                    </p>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-[#0e1116]">
                          Desktop &middot; n = {activeRoundData.desktopCount}
                        </span>
                        <span className="text-[22px] font-semibold text-[#0e1116]">
                          {activeRoundData.desktopCount > 0
                            ? activeRoundData.desktopResponsiveness.toFixed(1)
                            : "—"}
                        </span>
                      </div>
                      <div className="mt-1.5 h-[7px] w-full overflow-hidden rounded-[4px] bg-white">
                        {activeRoundData.desktopCount > 0 && (
                          <div
                            className="h-full rounded-[4px] bg-[#0e1116]"
                            style={{
                              width: `${(activeRoundData.desktopResponsiveness / 5) * 100}%`,
                            }}
                          />
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-[#0e1116]">
                          Mobile &middot; n = {activeRoundData.mobileCount}
                        </span>
                        <span className="text-[22px] font-semibold text-[#0e1116]">
                          {mobileRespUnlocked
                            ? activeRoundData.mobileResponsiveness.toFixed(1)
                            : "—"}
                        </span>
                      </div>
                      <div className="mt-1.5 h-[7px] w-full overflow-hidden rounded-[4px] bg-white">
                        {mobileRespUnlocked && (
                          <div
                            className="h-full rounded-[4px] bg-[#0e1116]"
                            style={{
                              width: `${(activeRoundData.mobileResponsiveness / 5) * 100}%`,
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 text-[13px] font-medium text-[#0e1116]">
                    {!mobileRespUnlocked ? (
                      <>
                        <p>Mobile unlocks at 10 reviews.</p>
                        <p>{mobileCountNeeded} more to go.</p>
                      </>
                    ) : (
                      <>
                        <p>
                          {deviceRespGap >= 0
                            ? `Mobile scores ${deviceRespGap.toFixed(1)} lower than desktop.`
                            : `Mobile scores ${Math.abs(deviceRespGap).toFixed(1)} higher than desktop.`}
                        </p>
                        <p>
                          UX: desktop {activeRoundData.uxDesktopScore.toFixed(1)} /
                          mobile {activeRoundData.uxMobileScore.toFixed(1)}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {!isEmpty && !isNewRound && (
              <div className="grid grid-cols-1 items-center gap-6 rounded-[16px] bg-white p-6 lg:grid-cols-[1fr_auto] lg:px-7 lg:py-8">
                <div>
                  <h3 className="text-[18px] font-semibold text-[#0e1116]">
                    From link visit to submission.
                  </h3>
                  <p className="mt-2 text-[13px] text-[#4a515c]">
                    {isEarly
                      ? `${total} of ${activeRoundData.linkVisits} visits became an impression`
                      : `${visitConversionPct}% of visits became an impression`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-6 lg:gap-14 xl:gap-20 lg:pr-10">
                  <div>
                    <p className="text-[35px] font-semibold text-[#0e1116]">
                      {activeRoundData.linkVisits}
                    </p>
                    <p className="text-[11px] text-[#4a515c]">Link visits</p>
                  </div>
                  <RightArrowGlyph className="size-[15px] text-[#4a515c]" />
                  <div>
                    <p className="text-[35px] font-semibold text-[#0e1116]">
                      {activeRoundData.projectOpened}
                    </p>
                    <p className="text-[11px] text-[#4a515c]">Project opened</p>
                  </div>
                  <RightArrowGlyph className="size-[15px] text-[#4a515c]" />
                  <div>
                    <p className="text-[35px] font-semibold text-[#0e1116]">
                      {total}
                    </p>
                    <p className="text-[11px] text-[#4a515c]">
                      Impressions submitted
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {(isEmpty || isNewRound) && (
            <div className="mt-6 rounded-[12px] bg-[#ebe9e1] p-5">
              <p className="text-[15px] font-semibold text-[#0e1116]">
                {isEmpty
                  ? "Tags, notes and quotes will appear here"
                  : `${activeRoundLabel} tags, notes and quotes will appear here`}
              </p>
              <p className="mt-1 text-[13px] text-[#4a515c]">
                {isEmpty
                  ? "Tags and notes arrive with each review. Quotes, device and round comparisons unlock at 10."
                  : "Earlier rounds stay available from the round switcher above."}
              </p>
            </div>
          )}

          {!isEmpty && !isNewRound && (
            <>
              <div className="mt-8 space-y-4">
                <h2 className="text-[25px] font-semibold text-[#0e1116]">
                  Tags and optional notes
                </h2>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-[388px_1fr]">
                  <div className="flex flex-col rounded-[16px] bg-white p-5">
                    <h3 className="text-[18px] font-semibold text-[#0e1116]">
                      What keeps coming up
                    </h3>
                    <p className="mt-1.5 text-[12px] text-[#4a515c]">
                      {isEarly
                        ? `Count of ${total} ${total === 1 ? "reviewer" : "reviewers"}`
                        : `Share of ${total} reviewers`}
                    </p>

                    <div className="mt-5 flex flex-1 flex-col justify-between gap-3">
                      {activeRoundData.tags.map((tag) => {
                        const rightLabel = tag.countText ?? `${tag.percent}%`;
                        return (
                          <div key={tag.label} className="space-y-1.5">
                            <div className="flex items-center justify-between text-[12px]">
                              <span className="font-medium text-[#0e1116]">
                                {tag.label}
                              </span>
                              <span className="font-semibold text-[#0e1116]">
                                {rightLabel}
                              </span>
                            </div>
                            <div className="h-[4px] w-full overflow-hidden rounded-[2px] bg-[#efede7]">
                              <div
                                className={cn(
                                  "h-full rounded-[2px]",
                                  tag.positive ? "bg-[#0f7b55]" : "bg-[#a8590a]"
                                )}
                                style={{ width: `${tag.percent}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-white p-5">
                    <h3 className="text-[18px] font-semibold text-[#0e1116]">
                      In their own words
                    </h3>
                    <div className="mt-3 flex flex-wrap items-center gap-3 border-b border-[#e4e2db] pb-3 text-[11px] font-medium">
                      {(
                        ["All", "Mobile", "Desktop", "Below 4★"] as const
                      ).map((tab, idx) => (
                        <span key={tab} className="inline-flex items-center gap-3">
                          {idx > 0 && (
                            <span className="text-[#e4e2db]" aria-hidden="true">
                              /
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setNoteFilter(tab)}
                            className={cn(
                              "cursor-pointer",
                              noteFilter === tab
                                ? "font-semibold text-[#0e1116]"
                                : "text-[#4a515c] hover:text-[#0e1116]"
                            )}
                          >
                            {tab}
                          </button>
                        </span>
                      ))}
                    </div>

                    {filteredNotes.length === 0 ? (
                      <p className="py-6 text-[13px] text-[#4a515c]">
                        No written reviewer notes in this view yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#e4e2db]">
                        {filteredNotes.map((note) => {
                          const isFlagged = flaggedNotes.includes(note.id);
                          return (
                            <div key={note.id} className="py-3">
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-[#4a515c]">
                                <span>
                                  {note.device.toUpperCase()} &middot;{" "}
                                  {note.role.toUpperCase()}
                                  {note.verified ? " · VERIFIED" : ""} &middot;{" "}
                                  {note.score} / 5
                                </span>
                                <span aria-hidden="true">&middot;</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    toggleFlaggedNoteInStore(project.id, note.id)
                                  }
                                  className={cn(
                                    "cursor-pointer",
                                    isFlagged
                                      ? "text-[#be3a22]"
                                      : "hover:text-[#0e1116]"
                                  )}
                                >
                                  {isFlagged ? "Flagged" : "Flag suspicious"}
                                </button>
                              </div>
                              <p className="mt-1.5 text-[12px] text-[#0e1116]">
                                +&nbsp;&nbsp;{note.positive}
                              </p>
                              <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#4a515c]">
                                <UpRightArrowGlyph className="size-[9px]" />
                                <span>{note.improve}</span>
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {isEarly || total < 10 ? (
                <div className="mt-6 rounded-[12px] bg-[#ebe9e1] p-5">
                  <p className="text-[15px] font-semibold text-[#0e1116]">
                    Numbers you can quote unlock at 10 impressions
                  </p>
                  <p className="mt-1 text-[13px] text-[#4a515c]">
                    {remainingToQuotes} more to go. The public proof card opens
                    at the same point.
                  </p>
                </div>
              ) : (
                <div className="mt-8 space-y-4">
                  <h2 className="text-[25px] font-semibold text-[#0e1116]">
                    Share results you control
                  </h2>

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_394px] lg:items-start">
                    <div className="flex flex-col justify-between rounded-[16px] bg-[#0e1116] p-6 text-white">
                      <div>
                        <p className="text-[11px] font-semibold text-[#d8f36a]">
                          NUMBERS YOU CAN QUOTE
                        </p>
                        <p className="mt-2 text-[12px] text-white">
                          Computed from this round. Quotes unlock at 10
                          impressions.
                        </p>

                        <div className="mt-7 space-y-[24px]">
                          {claimsList.map((claim, index) => {
                            const key = `claim-${index}`;
                            return (
                              <div
                                key={claim}
                                className="flex items-center justify-between gap-4 text-[12px]"
                              >
                                <p className="text-white">{claim}</p>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(key, claim)}
                                  className="shrink-0 cursor-pointer text-[11px] font-medium text-[#d8f36a] hover:underline"
                                >
                                  {copiedKey === key ? "Copied" : "Copy"}
                                </button>
                              </div>
                            );
                          })}

                          {!hasComparisonBaseline && (
                            <div className="flex items-center justify-between gap-4 text-[12px]">
                              <p className="text-white/55">
                                Round comparison unlocks when a second round
                                reaches 10.
                              </p>
                              <span className="shrink-0 text-[11px] font-medium text-white/45">
                                Locked
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="mt-7 text-[10px] text-[#d8f36a]">
                        {hasComparisonBaseline && previousRoundData
                          ? `Mobile comparison: ${formatRoundCode(prevRoundNumber)} n=${previousRoundData.mobileCount} / ${formatRoundCode(selectedRoundNumber)} n=${activeRoundData.mobileCount}. Other claims use n=${total}.`
                          : `All claims use n=${total}.`}
                      </p>
                    </div>

                    <div className="flex min-h-[396px] flex-col justify-between rounded-[16px] bg-[#d8f36a] p-6 text-[#0e1116]">
                      <div>
                        <p className="text-[11px] font-semibold">
                          PUBLIC PROOF CARD
                        </p>
                        <p className="mt-2 text-[19px] font-semibold">
                          {project.name}
                        </p>
                        <p className="mt-4 text-[52px] font-semibold leading-none">
                          {score.toFixed(1)} / 5
                        </p>
                        <p className="mt-4 text-[13px] font-medium">
                          {total} total &middot; {verified} verified &middot;
                          Round {formatRoundCode(selectedRoundNumber)}
                        </p>
                        <p className="mt-2 text-[12px]">
                          Read-only. Share in a portfolio or pitch.
                        </p>
                      </div>

                      <div>
                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              handleCopy(
                                "proof-link",
                                `${
                                  typeof window !== "undefined"
                                    ? window.location.origin
                                    : ""
                                }/proof/${project.slug}`
                              )
                            }
                            className="h-[44px] border border-[#e4e2db] bg-white"
                          >
                            {copiedKey === "proof-link"
                              ? "Link copied"
                              : "Copy link"}
                          </Button>
                          <Button
                            variant="outline"
                            asChild
                            className="h-[44px] bg-white"
                          >
                            <Link href={`/proof/${project.slug}#proof-card`}>
                              Download image
                            </Link>
                          </Button>
                        </div>

                        <Button
                          variant="outline"
                          asChild
                          className="mt-3 h-[44px] w-full bg-white"
                        >
                          <Link
                            href={`/proof/${project.slug}`}
                            className="inline-flex items-center justify-center gap-2"
                          >
                            <span>View public results</span>
                            <UpRightArrowGlyph className="size-[10px]" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <p className="mt-6 text-[11px] text-[#4a515c]">
            Verified = signed in &middot; One review per project / round; repeats
            update it &middot; Flag suspicious entries to exclude from stats.
          </p>
        </div>
      </div>
    </WorkspaceShell>
  );
}

export function ProjectAnalyticsPageView({
  params,
  initialState,
}: {
  params: Promise<{ id: string }>;
  initialState?: AnalyticsState;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ProjectAnalyticsContent params={params} initialState={initialState} />
    </Suspense>
  );
}

export default function ProjectAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <ProjectAnalyticsPageView params={params} />;
}
