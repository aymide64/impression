"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Copy, ExternalLink } from "lucide-react";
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

  const defaultState: AnalyticsState =
    initialState ??
    stateParam ??
    (id === "no-impressions" || project.totalImpressions === 0
      ? "empty"
      : project.totalImpressions < 10
        ? "early"
        : project.totalImpressions < 30
          ? "moderate"
          : "strong");

  const [selectedRound, setSelectedRound] = useState<string>(
    defaultState === "new-round" ? "Round 03" : "Round 02"
  );
  const [noteFilter, setNoteFilter] = useState<NoteFilter>("All");
  const [flaggedNotes, setFlaggedNotes] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [speedRan, setSpeedRan] = useState(false);
  const [linkCheckedRecently, setLinkCheckedRecently] = useState(false);

  const activeState: AnalyticsState =
    defaultState === "new-round" && selectedRound === "Round 02"
      ? "strong"
      : defaultState === "strong" && selectedRound === "Round 03"
        ? "new-round"
        : defaultState;

  const isEarly = activeState === "early";
  const isEmpty = activeState === "empty";
  const isModerate = activeState === "moderate";
  const isNewRound = activeState === "new-round";
  const isUnreachable = activeState === "unreachable";
  const isStrongOrUnreachable =
    activeState === "strong" || activeState === "unreachable";

  const showMultiRoundTabs =
    project.round !== "v1" || isStrongOrUnreachable || isNewRound;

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
      : `${project.domain}  /  ${project.type}  /  Collected over ${project.daysCollecting} days`;

  const roundContextTitle = isNewRound
    ? "Round 03 · Current"
    : showMultiRoundTabs
      ? `${selectedRound} · Current`
      : "Round 01 · Current";

  const showStartRoundButton = !isEmpty && !isNewRound;

  const mobileHeader = (
    <div className="flex h-[74px] items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <Link
          href="/projects"
          aria-label="Back to projects"
          className="text-[#0e1116]"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <span className="text-[16px] font-semibold text-[#0e1116]">
          Project insights
        </span>
      </div>

      <Link
        href={`/review/${project.slug}`}
        aria-label="Open review page"
        className="text-[#0e1116]"
      >
        <ExternalLink className="size-5" />
      </Link>
    </div>
  );

  return (
    <WorkspaceShell activeNav="insights" mobileHeader={mobileHeader}>
      <div className="mx-auto max-w-[1216px] px-6 py-4 sm:px-10 lg:px-8 lg:pb-10 lg:pt-8 xl:pl-[48px] xl:pr-[56px]">
        <div className="mb-5 hidden items-center lg:flex">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#4a515c] hover:text-[#0e1116]"
          >
            <LeftArrowGlyph className="size-[10px]" />
            <span>All projects</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:hidden">
          <Button variant="outline" asChild className="h-[44px]">
            <Link href={`/projects/${project.id}/settings`}>
              Project settings
            </Link>
          </Button>
          {showStartRoundButton ? (
            <Button variant="outline" asChild className="h-[44px]">
              <Link href={`/projects/${project.id}/round`}>
                Start new round
              </Link>
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => handleCopy("share-mobile", shareReviewUrl)}
              className="h-[44px]"
            >
              {copiedKey === "share-mobile" ? "Link copied" : "Copy link"}
            </Button>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-5 lg:mt-0 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="max-w-[380px] text-[32px] font-semibold leading-[1.12] text-[#0e1116] lg:text-[44px]">
              {project.name}
            </h1>
            <p className="mt-2.5 text-[12px] font-normal text-[#4a515c] lg:mt-[18px] lg:text-[13px]">
              <span className="lg:hidden">
                {project.domain} &middot; {project.type}
              </span>
              <span className="hidden lg:inline">{displaySubtitle}</span>
            </p>
          </div>

          <div className="hidden items-center gap-3 pt-2 lg:flex">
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

        {isUnreachable && (
          <div className="mt-4 flex flex-col gap-4 rounded-[12px] border border-[#f5d0c8] bg-[#fdf2f0] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <p className="text-[15px] font-semibold text-[#0e1116]">
                Reviewers can&rsquo;t open this project right now.
              </p>
              <p className="max-w-[600px] text-[13px] leading-[1.45] text-[#4a515c]">
                The live link stopped responding, so new reviews are paused. Your{" "}
                {project.totalImpressions} impressions and all scores below are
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
              {isEmpty || isNewRound
                ? "— / 5"
                : `${project.overallScore.toFixed(1)} / 5`}
            </p>
            <p className="mt-4 text-[12px] text-white">
              {isEmpty
                ? "No ratings yet"
                : isNewRound
                  ? "No ratings in Round 03 yet"
                  : isEarly || isModerate
                    ? `Based on ${project.totalImpressions} impressions`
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
                  ? `5 of ${project.totalImpressions}`
                  : `${project.approvalRate}%`}
            </p>
            <p className="mt-4 text-[12px] text-[#4a515c]">
              {isEmpty || isNewRound
                ? "Appears with the first rating"
                : isEarly
                  ? "rated Overall 4 or 5"
                  : isModerate
                    ? `15 of ${project.totalImpressions} rated Overall 4 or 5`
                    : `37 of ${project.totalImpressions} rated Overall 4 or 5`}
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
              {isEmpty || isNewRound ? 0 : project.totalImpressions}
            </p>
            <p className="mt-4 text-[12px] text-[#4a515c]">
              {isEmpty || isNewRound
                ? "0 verified · included in total"
                : `${project.verifiedImpressions} verified · included in total`}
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
                        {project.overallScore.toFixed(1)} / 5
                      </p>
                      <p className="mt-4 text-[13px] font-medium">
                        {project.totalImpressions} total &middot;{" "}
                        {project.verifiedImpressions} verified &middot; Round{" "}
                        {project.round}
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
