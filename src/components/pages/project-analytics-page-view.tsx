"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Copy, Menu, X } from "lucide-react";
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
  getProjectByIdOrSlug,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export type AnalyticsState =
  | "empty"
  | "early"
  | "moderate"
  | "strong"
  | "new-round"
  | "unreachable";

type NoteFilter = "All" | "Mobile" | "Desktop" | "Below 4★";

const STAGE_SEQUENCE: {
  state: "empty" | "early" | "moderate" | "strong";
  label: string;
  mobileLabel: string;
  nextLabel: string;
}[] = [
  {
    state: "empty",
    label: "0 · No impressions",
    mobileLabel: "0 · Empty",
    nextLabel: "Next: Early data (1–9)",
  },
  {
    state: "early",
    label: "1–9 · Early data",
    mobileLabel: "1–9 · Early",
    nextLabel: "Next: Moderate signal (10–29)",
  },
  {
    state: "moderate",
    label: "10–29 · Moderate",
    mobileLabel: "10–29 · Moderate",
    nextLabel: "Next: Strong signal (30+)",
  },
  {
    state: "strong",
    label: "30+ · Strong signal",
    mobileLabel: "30+ · Strong",
    nextLabel: "Reset to zero impressions",
  },
];

function getStageMetrics(state: AnalyticsState) {
  switch (state) {
    case "empty":
      return {
        total: 0,
        verified: 0,
        score: 0,
        approval: 0,
        approvedCount: 0,
        days: 0,
        round: "v1",
      };
    case "early":
      return {
        total: 7,
        verified: 4,
        score: 3.9,
        approval: 71,
        approvedCount: 5,
        days: 3,
        round: "v1",
      };
    case "moderate":
      return {
        total: 18,
        verified: 14,
        score: 4.3,
        approval: 83,
        approvedCount: 15,
        days: 9,
        round: "v1",
      };
    case "new-round":
      return {
        total: 0,
        verified: 0,
        score: 0,
        approval: 0,
        approvedCount: 0,
        days: 0,
        round: "v3",
      };
    case "strong":
    case "unreachable":
    default:
      return {
        total: 42,
        verified: 34,
        score: 4.5,
        approval: 88,
        approvedCount: 37,
        days: 12,
        round: "v2",
      };
  }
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
  const project = getProjectByIdOrSlug(id);
  const defaultState: AnalyticsState = initialState ?? stateParam ?? "empty";

  return (
    <ProjectAnalyticsInner
      key={`${project.id}-${defaultState}`}
      project={project}
      defaultState={defaultState}
    />
  );
}

function ProjectAnalyticsInner({
  project,
  defaultState,
}: {
  project: ReturnType<typeof getProjectByIdOrSlug>;
  defaultState: AnalyticsState;
}) {
  const [stageOverride, setStageOverride] = useState<AnalyticsState | null>(
    null
  );
  const [selectedRound, setSelectedRound] = useState<string>(
    defaultState === "new-round" ? "Round 03" : "Round 02"
  );
  const [noteFilter, setNoteFilter] = useState<NoteFilter>("All");
  const [flaggedNotes, setFlaggedNotes] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [speedRan, setSpeedRan] = useState(false);
  const [linkCheckedRecently, setLinkCheckedRecently] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const baseState = stageOverride ?? defaultState;
  const activeState: AnalyticsState =
    baseState === "new-round" && selectedRound === "Round 02"
      ? "strong"
      : baseState === "strong" && selectedRound === "Round 03"
        ? "new-round"
        : baseState;

  const isEarly = activeState === "early";
  const isEmpty = activeState === "empty";
  const isModerate = activeState === "moderate";
  const isNewRound = activeState === "new-round";
  const isUnreachable = activeState === "unreachable";
  const isStrongOrUnreachable =
    activeState === "strong" || activeState === "unreachable";

  const stageIndex = STAGE_SEQUENCE.findIndex((s) => s.state === activeState);
  const currentStageConfig =
    STAGE_SEQUENCE[stageIndex >= 0 ? stageIndex : 0];
  const nextProgressionState =
    stageIndex >= 0 && stageIndex < STAGE_SEQUENCE.length - 1
      ? STAGE_SEQUENCE[stageIndex + 1].state
      : "empty";

  const handleSelectProgression = (nextState: AnalyticsState) => {
    setStageOverride(nextState);
    if (nextState === "strong") {
      setSelectedRound("Round 02");
    } else if (nextState === "new-round") {
      setSelectedRound("Round 03");
    } else {
      setSelectedRound("Round 01");
    }
  };

  const metrics = getStageMetrics(activeState);
  const showMultiRoundTabs = isStrongOrUnreachable || isNewRound;

  const pillars = isEarly
    ? TASKWELL_PILLARS
    : isModerate
      ? NORTHWIND_PILLARS
      : LUMEN_PILLARS;

  const notesList = isEarly
    ? TASKWELL_NOTES
    : isModerate
      ? NORTHWIND_NOTES
      : LUMEN_NOTES;

  const claimsList = isModerate ? NORTHWIND_CLAIMS : QUOTABLE_CLAIMS;

  const filteredNotes = notesList.filter((note) => {
    if (noteFilter === "Mobile") return note.device === "Mobile";
    if (noteFilter === "Desktop") return note.device === "Desktop";
    if (noteFilter === "Below 4★") return note.score < 4;
    return true;
  });

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const toggleFlag = (noteId: string) => {
    setFlaggedNotes((prev) =>
      prev.includes(noteId)
        ? prev.filter((item) => item !== noteId)
        : [...prev, noteId]
    );
  };

  const shareReviewUrl = `${
    typeof window !== "undefined" ? window.location.origin : ""
  }/review/${project.slug}/bridge`;

  const displaySubtitle = isEmpty
    ? `${project.domain}  /  ${project.type}  /  Published today`
    : isNewRound
      ? `${project.domain}  /  ${project.type}  /  Round 03 started today`
      : `${project.domain}  /  ${project.type}  /  Collected over ${metrics.days} days`;

  const roundContextTitle = isNewRound
    ? "Round 03 · Current"
    : showMultiRoundTabs
      ? `${selectedRound} · Current`
      : "Round 01 · Current";

  const showStartRoundButton = !isEmpty && !isNewRound;

  const mobileHeader = (
    <div className="relative z-50">
      <div className="flex h-[84px] items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link
            href="/projects"
            aria-label="Back to projects"
            className="inline-flex size-[44px] items-center justify-center text-[#0e1116]"
          >
            <ArrowLeft className="size-5" />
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
          className="inline-flex size-[44px] items-center justify-center rounded-[9px] border border-[#e4e2db] bg-white text-[#0e1116]"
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
            className="fixed inset-x-0 bottom-0 top-[84px] z-40 bg-[#0e1116]/40"
          />
          <div className="absolute inset-x-0 top-[84px] z-50 bg-[#f5f4f0] px-6 pb-6 pt-4 shadow-lg">
            <p className="text-[10px] font-semibold tracking-[0.04em] text-[#4a515c]">
              THIS PROJECT
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleCopy("mobile-menu-copy", shareReviewUrl)}
                className="flex h-[48px] items-center justify-center gap-2 rounded-[10px] bg-[#d8f36a] px-3 text-[13px] font-semibold text-[#0e1116]"
              >
                <Copy className="size-4" />
                <span>
                  {copiedKey === "mobile-menu-copy"
                    ? "Link copied"
                    : "Copy review link"}
                </span>
              </button>
              <Link
                href={`/projects/${project.id}/settings`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[48px] items-center justify-center gap-2 rounded-[10px] border border-[#e4e2db] bg-white px-3 text-[13px] font-semibold text-[#0e1116]"
              >
                <HorizontalSlidersGlyph className="size-4" />
                <span>Project settings</span>
              </Link>
            </div>

            <div className="mt-4 divide-y divide-[#e4e2db]">
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>Open live project</span>
                <span aria-hidden="true">&nearr;</span>
              </a>
              <Link
                href={`/proof/${project.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>View public results</span>
                <span aria-hidden="true">&nearr;</span>
              </Link>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-[10px] bg-white p-3">
              <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#e7dffa] text-[15px] font-semibold text-[#0e1116]">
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
                <span aria-hidden="true">&nearr;</span>
              </Link>
              <Link
                href="/welcome"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>Help &amp; documentation</span>
                <span aria-hidden="true">&nearr;</span>
              </Link>
              <Link
                href="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
              >
                <span>Sign out</span>
                <span aria-hidden="true">&rarr;</span>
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
                  {(isNewRound
                    ? [
                        { id: "Round 01", label: "v1" },
                        { id: "Round 02", label: "v2" },
                        { id: "Round 03", label: "v3 · current" },
                      ]
                    : [
                        { id: "Round 01", label: "v1" },
                        { id: "Round 02", label: "v2 · current" },
                        { id: "Round 03", label: "v3" },
                      ]
                  ).map((chip) => {
                    const active = selectedRound === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setSelectedRound(chip.id)}
                        className={cn(
                          "h-[25px] rounded-[12px] px-2.5 text-[10px] font-medium",
                          active
                            ? "bg-[#0e1116] text-white"
                            : "bg-white text-[#0e1116]"
                        )}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                  <span
                    className={cn(
                      "inline-flex h-[25px] items-center rounded-[12px] px-2.5 text-[10px] font-medium",
                      isUnreachable
                        ? "bg-[#fdf2f0] text-[#be3a22]"
                        : isNewRound
                          ? "bg-white text-[#0e1116]"
                          : "bg-[#d8f36a] text-[#0e1116]"
                    )}
                  >
                    {isUnreachable
                      ? "Reviews paused"
                      : isNewRound
                        ? "Collecting"
                        : "Strong signal"}
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex h-[25px] items-center rounded-[12px] bg-[#0e1116] px-2.5 text-[10px] font-medium text-white">
                    v1 &middot; current
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-[25px] items-center rounded-[12px] px-2.5 text-[10px] font-medium",
                      isModerate
                        ? "bg-[#e7dffa] text-[#0e1116]"
                        : "bg-white text-[#0e1116]"
                    )}
                  >
                    {isEmpty
                      ? "No reviews yet"
                      : isModerate
                        ? "Moderate signal"
                        : "Collecting"}
                  </span>
                </>
              )}
            </div>

            {!isUnreachable && !isNewRound && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-[12px] bg-white p-2">
                <div className="flex flex-1 flex-wrap items-center gap-1">
                  {STAGE_SEQUENCE.map((stage) => {
                    const active = activeState === stage.state;
                    return (
                      <button
                        key={stage.state}
                        type="button"
                        onClick={() => handleSelectProgression(stage.state)}
                        className={cn(
                          "h-[28px] rounded-[8px] px-2 text-[10px] font-medium transition-colors",
                          active
                            ? "bg-[#0e1116] text-white"
                            : "bg-[#f5f4f0] text-[#4a515c] hover:text-[#0e1116]"
                        )}
                      >
                        {stage.mobileLabel}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectProgression(nextProgressionState)}
                  className="h-[28px] shrink-0 rounded-[8px] bg-[#d8f36a] px-2.5 text-[10px] font-semibold text-[#0e1116]"
                >
                  {currentStageConfig.nextLabel}
                </button>
              </div>
            )}
          </div>

          {isUnreachable && (
            <div className="space-y-3 rounded-[14px] border border-[#f5d0c8] bg-[#fdf2f0] p-4">
              <p className="text-[14px] font-semibold text-[#0e1116]">
                Reviewers can&rsquo;t open this project right now.
              </p>
              <p className="text-[12px] leading-[1.45] text-[#4a515c]">
                The live link stopped responding. Your {metrics.total}{" "}
                impressions and scores below are unchanged.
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
                <Button variant="outline" asChild className="h-[42px] text-[12px]">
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
                    {isEmpty || isNewRound ? "—" : metrics.score.toFixed(1)}
                  </span>
                  <span className="text-[20px] font-normal">/ 5</span>
                </div>
                <span className="text-[13px] font-semibold">
                  {isEmpty
                    ? "0 reviews"
                    : isNewRound
                      ? "v2: 4.5 / 5"
                      : isEarly
                        ? "3 more to 10"
                        : isModerate
                          ? "Quotes unlocked"
                          : "+0.6 vs v1"}
                </span>
              </div>
              <p className="mt-3 text-[10px] font-normal">
                {isEmpty
                  ? "0 total · 0 verified · Published today"
                  : isNewRound
                    ? "0 total · Round 03 started today"
                    : `${metrics.total} total · ${metrics.verified} verified · ${metrics.days} days`}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-[12px] bg-white p-3">
                <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                  {isEmpty || isNewRound
                    ? "—"
                    : isEarly
                      ? `${metrics.approvedCount}/${metrics.total}`
                      : `${metrics.approval}%`}
                </p>
                <p className="mt-2 text-[10px] text-[#4a515c]">
                  {isEarly ? "Rated 4 or 5" : "Approval"}
                </p>
              </div>
              <div className="rounded-[12px] bg-white p-3">
                <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                  {isEmpty || isNewRound
                    ? "0/0"
                    : `${metrics.verified}/${metrics.total}`}
                </p>
                <p className="mt-2 text-[10px] text-[#4a515c]">Verified</p>
              </div>
              <div className="rounded-[12px] bg-white p-3">
                <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                  {isEmpty || isNewRound ? 0 : metrics.total}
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
                    ? "Round 03 is open. Round 02 stays on record."
                    : isEarly
                      ? "A first look, not a conclusion."
                      : "Ready to quote. 12 more for a strong signal."}
              </h2>
              <p className="text-[15px] leading-[1.45] text-[#0e1116]">
                {isEmpty
                  ? "Share the link. People explore the project, then rate five areas."
                  : isNewRound
                    ? "Same review link. New submissions now count towards Round 03."
                    : isEarly
                      ? "7 of 10 impressions · Invite 3 more reviewers to unlock summary quotes."
                      : "Your average is steady enough to share with its count."}
              </p>

              {isEarly && (
                <div className="flex gap-[5px]">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "h-[6px] flex-1 rounded-[3px]",
                        idx < 7 ? "bg-[#a8590a]" : "bg-white"
                      )}
                    />
                  ))}
                </div>
              )}

              <p className="text-[13px] leading-[1.45] text-[#4a515c]">
                {isEarly
                  ? "Small samples can shift quickly. Round and device comparisons stay hidden until both samples have at least 10."
                  : isModerate
                    ? "Quotes are active. Round comparisons unlock after a second round."
                    : "Scores and quotes appear automatically as reviews arrive."}
              </p>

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
            </div>
          )}

          <div className="rounded-[16px] bg-white p-[18px]">
            <h2 className="text-[22px] font-semibold leading-[1.3] text-[#0e1116]">
              {isNewRound ? "Round 02 baseline" : "Compare the ratings"}
            </h2>
            <p className="mt-1.5 text-[11px] text-[#4a515c]">
              {isEmpty
                ? "Scores appear after the first submission"
                : isNewRound
                  ? "Compared with Round 03 once it reaches 10 impressions"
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
                  STILL PUBLIC · ROUND 02
                </p>
                <p className="text-[28px] font-semibold text-[#0e1116]">
                  4.5 / 5
                </p>
                <p className="text-[12px] text-[#4a515c]">
                  Your public page stays on Round 02 until you publish Round 03.
                </p>
                <Button variant="outline" asChild className="h-[44px] w-full bg-white">
                  <Link href={`/proof/${project.slug}`}>
                    View public results &nearr;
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
                  Automated speed: {project.speedScore ?? 92}/100 &middot;
                  sample, not a rating
                </p>
              </div>
            ) : (
              <div>
                <h2 className="text-[21px] font-semibold text-[#0e1116]">
                  Compare device scores.
                </h2>
                <p className="mt-1.5 text-[12px] text-[#4a515c]">
                  {isModerate
                    ? "Mobile unlocks at 10 reviews (3 more to go)."
                    : "Responsiveness is 0.6 lower on mobile."}
                </p>

                <div className="mt-4 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#0e1116]">
                      <span>
                        {isModerate ? "Desktop · n=11" : "Desktop · n=23"}
                      </span>
                      <span className="text-[14px] font-semibold">
                        {isModerate ? "4.2" : "4.5"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-[7px] w-full overflow-hidden rounded-[4px] bg-white">
                      <div
                        className="h-full rounded-[4px] bg-[#0e1116]"
                        style={{ width: isModerate ? "84%" : "90%" }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#0e1116]">
                      <span>
                        {isModerate ? "Mobile · n=7" : "Mobile · n=19"}
                      </span>
                      <span className="text-[14px] font-semibold">
                        {isModerate ? "—" : "3.9"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-[7px] w-full overflow-hidden rounded-[4px] bg-white">
                      {!isModerate && (
                        <div className="h-full w-[78%] rounded-[4px] bg-[#0e1116]" />
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-[10px] text-[#4a515c]">
                  Automated speed: {project.speedScore ?? 92}/100 &middot;
                  sample, not a rating
                </p>
              </div>
            )}
          </div>

          {!isEmpty && !isNewRound && (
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
                    ? "3 more to go"
                    : isNewRound
                      ? "Round 02 remains live on your public page"
                      : "Share your review link to collect the first rating"}
                </p>
              </>
            ) : (
              <>
                <p className="text-[16px] font-medium leading-[1.35]">
                  &ldquo;{metrics.approval}% of reviewers rated this project 4/5
                  or higher overall.&rdquo;
                </p>
                <p className="text-[11px] text-white/80">
                  {metrics.approvedCount} of {metrics.total} reviewers &middot;
                  Round {metrics.round}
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
                    <Link href={`/proof/${project.slug}`}>
                      View public results &nearr;
                    </Link>
                  </Button>
                </div>
              </>
            )}

            <p className="text-[10px] text-white/80">
              {isEmpty || isNewRound
                ? "0 link visits → 0 opened → 0 rated"
                : isEarly
                  ? "38 link visits → 22 opened → 7 rated"
                  : isModerate
                    ? "64 link visits → 41 opened → 18 rated"
                    : "168 link visits → 121 opened → 42 rated"}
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
                <Button variant="accent" asChild className="h-[44px] w-[192px]">
                  <Link href={`/projects/${project.id}/round`}>
                    Start new round
                  </Link>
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
                {(isNewRound
                  ? ["Round 01", "Round 02", "Round 03"]
                  : ["Round 01", "Round 02"]
                ).map((roundOption) => {
                  const active = selectedRound === roundOption;
                  return (
                    <button
                      key={roundOption}
                      type="button"
                      onClick={() => setSelectedRound(roundOption)}
                      className={cn(
                        "h-[32px] rounded-[8px] px-3 text-[12px] font-medium transition-colors cursor-pointer",
                        active
                          ? "bg-[#0e1116] text-white"
                          : "bg-[#f5f4f0] text-[#4a515c] hover:text-[#0e1116]"
                      )}
                    >
                      {roundOption}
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

        {!isUnreachable && !isNewRound && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-white px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="pr-2 text-[11px] font-semibold tracking-[0.02em] text-[#4a515c]">
                DATA STAGE
              </span>
              {STAGE_SEQUENCE.map((stage) => {
                const active = activeState === stage.state;
                return (
                  <button
                    key={stage.state}
                    type="button"
                    onClick={() => handleSelectProgression(stage.state)}
                    className={cn(
                      "h-[30px] rounded-[8px] px-3 text-[12px] font-medium transition-colors cursor-pointer",
                      active
                        ? "bg-[#0e1116] text-white"
                        : "bg-[#f5f4f0] text-[#4a515c] hover:text-[#0e1116]"
                    )}
                  >
                    {stage.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleSelectProgression(nextProgressionState)}
              className="inline-flex h-[32px] items-center gap-1.5 rounded-[8px] bg-[#d8f36a] px-3.5 text-[12px] font-semibold text-[#0e1116] transition-colors hover:bg-[#cde95a] cursor-pointer"
            >
              <span>{currentStageConfig.nextLabel}</span>
              <RightArrowGlyph className="size-[9px]" />
            </button>
          </div>
        )}

        {isUnreachable && (
          <div className="mt-4 flex flex-col gap-4 rounded-[12px] border border-[#f5d0c8] bg-[#fdf2f0] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <p className="text-[15px] font-semibold text-[#0e1116]">
                Reviewers can&rsquo;t open this project right now.
              </p>
              <p className="max-w-[600px] text-[13px] leading-[1.45] text-[#4a515c]">
                The live link stopped responding, so new reviews are paused. Your{" "}
                {metrics.total} impressions and all scores below are
                unchanged.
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
              {isEmpty || isNewRound ? "— / 5" : `${metrics.score.toFixed(1)} / 5`}
            </p>
            <p className="mt-4 text-[12px] text-white">
              {isEmpty
                ? "No ratings yet"
                : isNewRound
                  ? "No ratings in Round 03 yet"
                  : isEarly || isModerate
                    ? `Based on ${metrics.total} impressions`
                    : `Automated speed: ${project.speedScore ?? 92}/100 · sample`}
            </p>
            <p className="mt-3 text-[11px] font-medium text-[#d8f36a]">
              {isEmpty
                ? "Zero responses is not a zero score"
                : isNewRound
                  ? "Round 02 finished at 4.5 / 5"
                  : isEarly
                    ? "Early average, not a conclusion"
                    : isModerate
                      ? "Quotes unlocked"
                      : "+0.6 vs v1"}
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
                  ? `${metrics.approvedCount} of ${metrics.total}`
                  : `${metrics.approval}%`}
            </p>
            <p className="mt-4 text-[12px] text-[#4a515c]">
              {isEmpty || isNewRound
                ? "Appears with the first rating"
                : isEarly
                  ? "rated Overall 4 or 5"
                  : `${metrics.approvedCount} of ${metrics.total} rated Overall 4 or 5`}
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
                    ? "Round 02: 88%"
                    : "Overall approval"}
              </p>
            )}
          </div>

          <div className="rounded-[16px] bg-white p-6">
            <p className="text-[10px] font-semibold text-[#4a515c]">
              TOTAL IMPRESSIONS
            </p>
            <p className="mt-2 text-[49px] font-semibold leading-[1.2] text-[#0e1116]">
              {isEmpty || isNewRound ? 0 : metrics.total}
            </p>
            <p className="mt-4 text-[12px] text-[#4a515c]">
              {isEmpty || isNewRound
                ? "0 verified · included in total"
                : `${metrics.verified} verified · included in total`}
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
                  ? "Collecting · 3 more to unlock quotes"
                  : isModerate
                    ? "Moderate Signal · 10–29 reviews"
                    : isNewRound
                      ? "Round 02: 42 impressions"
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
                      Round 03 is open.
                      <br />
                      Round 02 stays on record.
                    </>
                  ) : isEarly ? (
                    "A first look, not a conclusion."
                  ) : (
                    "Ready to quote. 12 more for a strong signal."
                  )}
                </h2>
                <p className="text-[14px] leading-[1.45] text-[#4a515c]">
                  {isEmpty
                    ? "Share the link. People explore the project, then rate five areas."
                    : isNewRound
                      ? "Same review link. New submissions now count towards Round 03."
                      : isEarly
                        ? "Small samples can shift quickly. Invite 3 more reviewers to unlock summary quotes and comparisons."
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
                    <div className="h-full w-[70%] rounded-[3px] bg-[#0e1116]" />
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
                    <div className="h-full w-[42%] rounded-[3px] bg-[#a8590a]" />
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
                  ? "Your Round 02 baseline"
                  : isEmpty || isEarly
                    ? "The ratings behind the average"
                    : "The details behind the score"}
              </h3>
              <p className="mt-1.5 text-[12px] text-[#4a515c]">
                {isEmpty
                  ? "Scores appear after the first submission"
                  : isNewRound
                    ? "Round 03 is compared with these once it reaches 10 impressions"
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
                      isStrongOrUnreachable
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
                    {isStrongOrUnreachable && (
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
                    {isEmpty && !speedRan ? "Not tested" : "92 / 100"}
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
                    Round 02
                  </p>
                  <p className="mt-2 text-[46px] font-semibold leading-none text-[#0e1116]">
                    4.5 / 5
                  </p>
                  <p className="mt-3 text-[13px] text-[#0e1116]">
                    42 total &middot; 34 verified
                  </p>
                  <p className="mt-4 text-[13px] leading-[1.45] text-[#4a515c]">
                    Your public page stays on Round 02 until you choose to
                    publish the new round.
                  </p>
                </div>

                <Button variant="outline" asChild className="h-[48px] w-full bg-white">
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
                        {isModerate
                          ? "Desktop · n = 11"
                          : "Desktop · n = 23"}
                      </span>
                      <span className="text-[22px] font-semibold text-[#0e1116]">
                        {isModerate ? "4.2" : "4.5"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-[7px] w-full overflow-hidden rounded-[4px] bg-white">
                      <div
                        className="h-full rounded-[4px] bg-[#0e1116]"
                        style={{ width: isModerate ? "84%" : "90%" }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[#0e1116]">
                        {isModerate ? "Mobile · n = 7" : "Mobile · n = 19"}
                      </span>
                      <span className="text-[22px] font-semibold text-[#0e1116]">
                        {isModerate ? "—" : "3.9"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-[7px] w-full overflow-hidden rounded-[4px] bg-white">
                      {!isModerate && (
                        <div className="h-full w-[78%] rounded-[4px] bg-[#0e1116]" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 text-[13px] font-medium text-[#0e1116]">
                  {isModerate ? (
                    <>
                      <p>Mobile unlocks at 10 reviews.</p>
                      <p>3 more to go.</p>
                    </>
                  ) : (
                    <>
                      <p>Mobile scores 0.6 lower than desktop.</p>
                      <p>UX: desktop 4.5 / mobile 4.3</p>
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
                    ? "7 of 38 visits became an impression"
                    : isModerate
                      ? "28% of visits became an impression"
                      : "25% of visits became an impression"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 lg:gap-14 xl:gap-20 lg:pr-10">
                <div>
                  <p className="text-[35px] font-semibold text-[#0e1116]">
                    {isEarly ? 38 : isModerate ? 64 : 168}
                  </p>
                  <p className="text-[11px] text-[#4a515c]">Link visits</p>
                </div>
                <RightArrowGlyph className="size-[15px] text-[#4a515c]" />
                <div>
                  <p className="text-[35px] font-semibold text-[#0e1116]">
                    {isEarly ? 22 : isModerate ? 41 : 121}
                  </p>
                  <p className="text-[11px] text-[#4a515c]">Project opened</p>
                </div>
                <RightArrowGlyph className="size-[15px] text-[#4a515c]" />
                <div>
                  <p className="text-[35px] font-semibold text-[#0e1116]">
                    {isEarly ? 7 : isModerate ? 18 : 42}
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
                : "Round 03 tags, notes and quotes will appear here"}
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
                      ? "Count of 7 reviewers"
                      : isModerate
                        ? "Share of 18 reviewers"
                        : "Share of 42 reviewers"}
                  </p>

                  <div className="mt-5 flex flex-1 flex-col justify-between gap-3">
                    {(isEarly
                      ? TASKWELL_TAGS
                      : isModerate
                        ? NORTHWIND_TAGS
                        : LUMEN_TAGS
                    ).map((tag) => {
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
                              onClick={() => toggleFlag(note.id)}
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
                </div>
              </div>
            </div>

            {isEarly ? (
              <div className="mt-6 rounded-[12px] bg-[#ebe9e1] p-5">
                <p className="text-[15px] font-semibold text-[#0e1116]">
                  Numbers you can quote unlock at 10 impressions
                </p>
                <p className="mt-1 text-[13px] text-[#4a515c]">
                  3 more to go. The public proof card opens at the same point.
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

                        {isModerate && (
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
                      {isModerate
                        ? "All claims use n=18."
                        : "Mobile comparison: v1 n=14 / v2 n=19. Other claims use n=42."}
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
                        {metrics.score.toFixed(1)} / 5
                      </p>
                      <p className="mt-4 text-[13px] font-medium">
                        {metrics.total} total &middot; {metrics.verified}{" "}
                        verified &middot; Round {metrics.round}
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
