"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkspaceShell } from "@/components/shared/workspace-shell";
import { BrandHeader } from "@/components/shared/brand-header";
import { ImpressionLogo } from "@/components/shared/impression-logo";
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
  QUOTABLE_CLAIMS,
  getProjectByIdOrSlug,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type AnalyticsState = "full" | "early" | "empty";
type NoteFilter = "All" | "Mobile" | "Desktop" | "Below 4★";

function ProjectAnalyticsContent({
  params,
  initialState,
}: {
  params: Promise<{ id: string }>;
  initialState?: AnalyticsState;
}) {
  const { id } = use(params);
  const project = getProjectByIdOrSlug(id);

  const viewMode: AnalyticsState =
    initialState ??
    (id === "no-impressions"
      ? "empty"
      : project.totalImpressions === 0
        ? "empty"
        : project.totalImpressions < 10
          ? "early"
          : "full");

  const [selectedRound, setSelectedRound] = useState("v2");
  const [noteFilter, setNoteFilter] = useState<NoteFilter>("All");
  const [flaggedNotes, setFlaggedNotes] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [speedRan, setSpeedRan] = useState(false);

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const filteredNotes = LUMEN_NOTES.filter((note) => {
    if (noteFilter === "Mobile") return note.device === "Mobile";
    if (noteFilter === "Desktop") return note.device === "Desktop";
    if (noteFilter === "Below 4★") return note.score < 4;
    return true;
  });

  const toggleFlag = (noteId: string) => {
    setFlaggedNotes((prev) =>
      prev.includes(noteId)
        ? prev.filter((item) => item !== noteId)
        : [...prev, noteId]
    );
  };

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

  if (viewMode === "empty" || viewMode === "early") {
    return (
      <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
        {viewMode === "empty" ? (
          <BrandHeader
            showWorkspaceLinks
            mobileRightLabel="WORKSPACE"
            surface="white"
            borderBottom={false}
            fullWidthEdge
          />
        ) : (
          <header className="w-full bg-white">
            <div className="mx-auto flex w-full items-center justify-between gap-6 px-6 py-6 sm:px-10 lg:px-10 lg:py-10">
              <ImpressionLogo href="/" compact className="md:hidden" />
              <ImpressionLogo href="/" className="hidden md:inline-flex" />

              <span className="lg:hidden text-[10px] font-medium text-[#4a515c]">
                WORKSPACE
              </span>

              <div className="hidden lg:flex items-center gap-3 text-[12px] font-medium leading-[1.45] text-[#4a515c] sm:text-[13px]">
                <Link href="/projects" className="hover:text-[#0e1116]">
                  Projects
                </Link>
                <span aria-hidden="true">/</span>
                <span>Lumen Banking Redesign</span>
              </div>
            </div>
          </header>
        )}

        <main className="mx-auto w-full max-w-[1160px] px-6 xl:px-0 pb-12 pt-10 space-y-6">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium leading-[1.45] text-[#4a515c] hover:text-[#0e1116]"
          >
            <LeftArrowGlyph className="size-[10px]" />
            <span>All projects</span>
          </Link>

          <div className="space-y-2">
            <h1 className="text-[32px] font-semibold leading-[1.1] text-[#0e1116] lg:text-[40px]">
              Lumen Banking Redesign
            </h1>
            <p className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
              lumen-bank.vercel.app &middot; Web app
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex h-[48px] items-center justify-center rounded-[10px] border border-[#e4e2db] bg-[#0e1116] text-[14px] font-semibold text-white">
              Analytics
            </div>
            <Button variant="outline" asChild className="h-[48px]">
              <Link href={`/projects/${project.id}/settings`}>
                Project settings
              </Link>
            </Button>
          </div>

          {viewMode === "empty" ? (
            <>
              <div className="flex flex-col items-start gap-2 rounded-[10px] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
                <span className="text-[14px] font-semibold text-[#0e1116]">
                  Round 01 &middot; Current
                </span>
                <span className="text-[13px] font-medium text-[#0f7b55]">
                  Collecting impressions
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr_1fr]">
                <div className="rounded-[14px] bg-[#0e1116] p-6 text-white space-y-4">
                  <p className="text-[11px] font-semibold text-white">
                    OVERALL IMPRESSION
                  </p>
                  <p className="text-[52px] font-semibold leading-[1.1] lg:text-[64px]">
                    &mdash; / 5
                  </p>
                  <p className="text-[14px] text-white">No ratings yet</p>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:contents">
                  <div className="rounded-[14px] bg-white p-5 space-y-4">
                    <p className="text-[11px] font-semibold text-[#4a515c]">
                      TOTAL IMPRESSIONS
                    </p>
                    <p className="text-[36px] font-semibold leading-[1.1] text-[#0e1116]">
                      0
                    </p>
                    <p className="text-[12px] text-[#4a515c]">
                      Included in this round
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-white p-5 space-y-4">
                    <p className="text-[11px] font-semibold text-[#4a515c]">
                      VERIFIED
                    </p>
                    <p className="text-[36px] font-semibold leading-[1.1] text-[#0e1116]">
                      0
                    </p>
                    <p className="text-[12px] text-[#4a515c]">
                      Subset of total
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] bg-white p-6 space-y-4">
                <h2 className="text-[26px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[30px]">
                  Your project is ready.
                  <br />
                  Your first impression is next.
                </h2>
                <p className="text-[15px] text-[#4a515c]">
                  Invite people to explore the project and rate five areas. Zero
                  responses is not a zero score.
                </p>
                <div className="rounded-[8px] bg-[#f5f4f0] p-3.5 text-[13px] font-medium text-[#0e1116]">
                  Review link for Lumen Banking Redesign
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    type="button"
                    variant="accent"
                    onClick={() =>
                      handleCopy(
                        "empty-copy",
                        `${typeof window !== "undefined" ? window.location.origin : ""}/review/${project.slug}/bridge`
                      )
                    }
                    className="h-[48px] flex-1"
                  >
                    {copiedKey === "empty-copy"
                      ? "Copied review link"
                      : "Copy review link"}
                  </Button>
                  <Button variant="outline" asChild className="h-[48px] flex-1">
                    <Link href={`/review/${project.slug}`}>
                      Open review page
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_330px] lg:items-start">
                <div className="rounded-[14px] bg-white p-6 space-y-4">
                  <h2 className="text-[22px] font-semibold text-[#0e1116] lg:text-[24px]">
                    The ratings behind the average
                  </h2>
                  {LUMEN_PILLARS.map((pillar) => (
                    <div key={pillar.label} className="space-y-2">
                      <div className="flex justify-between text-[14px]">
                        <span className="font-medium text-[#0e1116]">
                          {pillar.label}
                        </span>
                        <span className="font-semibold text-[#0e1116]">
                          &mdash; / 5
                        </span>
                      </div>
                      <div className="h-[6px] w-full rounded-[3px] bg-[#efede7]" />
                    </div>
                  ))}
                  <p className="pt-2 text-[12px] text-[#4a515c]">
                    Scores appear after the first submission. No charts or
                    comparisons are shown before then.
                  </p>
                </div>

                <div className="flex flex-col gap-4 lg:justify-between lg:gap-6 rounded-[14px] bg-[#e7dffa] p-6 lg:h-[316px]">
                  <div className="space-y-4 lg:space-y-0">
                    <p className="text-[11px] font-semibold text-[#4a515c]">
                      AUTOMATED / SEPARATE FROM PEOPLE
                    </p>
                    <p className="lg:mt-4 text-[30px] font-semibold leading-[1.1] text-[#0e1116]">
                      {speedRan ? "92 / 100" : "Not tested"}
                    </p>
                  </div>

                  <div className="space-y-4 lg:space-y-0">
                    <h3 className="text-[18px] font-semibold text-[#0e1116]">
                      Automated speed
                    </h3>
                    <p className="lg:mt-2 text-[14px] leading-[1.45] text-[#4a515c]">
                      Run a test to measure speed separately. It will not create
                      a human impression.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSpeedRan(true)}
                    className="h-[48px] w-full"
                  >
                    {speedRan ? "Run speed test again" : "Run speed test"}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col items-start gap-2 rounded-[10px] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
                <span className="text-[14px] font-semibold text-[#0e1116]">
                  Round 02 &middot; Current
                </span>
                <span className="text-[13px] font-medium text-[#0f7b55]">
                  Collecting impressions
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[432px_1fr_1fr]">
                <div className="rounded-[14px] bg-[#0e1116] p-6 text-white space-y-4 lg:h-[145px]">
                  <p className="text-[11px] font-semibold text-white">
                    EARLY AVERAGE / NOT A CONCLUSION
                  </p>
                  <p className="text-[52px] font-semibold leading-[1.1] lg:text-[36px]">
                    3.9 / 5
                  </p>
                  <p className="text-[14px] text-white">Based on 7 impressions</p>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:contents">
                  <div className="rounded-[14px] bg-white p-5 space-y-4">
                    <p className="text-[11px] font-semibold text-[#4a515c]">
                      TOTAL IMPRESSIONS
                    </p>
                    <p className="text-[36px] font-semibold leading-[1.1] text-[#0e1116]">
                      7
                    </p>
                    <p className="text-[12px] text-[#4a515c]">
                      Included in this round
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-white p-5 space-y-4">
                    <p className="text-[11px] font-semibold text-[#4a515c]">
                      VERIFIED
                    </p>
                    <p className="text-[36px] font-semibold leading-[1.1] text-[#0e1116]">
                      4
                    </p>
                    <p className="text-[12px] text-[#4a515c]">Subset of total</p>
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] bg-[#fcefd9] lg:bg-white p-6 space-y-4">
                <h2 className="text-[22px] font-semibold text-[#0e1116]">
                  A first look, not a conclusion.
                </h2>
                <p className="text-[15px] text-[#0e1116]">
                  7 of 10 impressions &middot; Invite 3 more reviewers to unlock
                  summary quotes.
                </p>

                <div className="grid grid-cols-10 gap-1.5">
                  {Array.from({ length: 10 }).map((_, index) => (
                    <div
                      key={index}
                      className={cn(
                        "h-[6px] rounded-[3px]",
                        index < 7
                          ? "bg-[#a8590a] lg:bg-[#4a515c]"
                          : "bg-white lg:bg-[#efede7]"
                      )}
                    />
                  ))}
                </div>

                <p className="text-[13px] text-[#4a515c]">
                  Small samples can shift quickly. Round and device comparisons
                  stay hidden until both samples have at least 10.
                </p>

                <Button
                  type="button"
                  variant="accent"
                  onClick={() =>
                    handleCopy(
                      "early-copy",
                      `${typeof window !== "undefined" ? window.location.origin : ""}/review/${project.slug}/bridge`
                    )
                  }
                  className="h-[48px] w-full"
                >
                  {copiedKey === "early-copy"
                    ? "Copied review link"
                    : "Copy review link"}
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_330px]">
                <div className="rounded-[14px] bg-white p-6 space-y-4">
                  <h2 className="text-[22px] font-semibold text-[#0e1116] lg:text-[24px]">
                    The ratings behind the average
                  </h2>
                  {[
                    { label: "UI", score: 4.1 },
                    { label: "UX", score: 3.8 },
                    { label: "Functionality", score: 4.0 },
                    { label: "Responsiveness", score: 3.6 },
                  ].map((item) => (
                    <div key={item.label} className="space-y-2">
                      <div className="flex justify-between text-[14px]">
                        <span className="font-medium text-[#0e1116]">
                          {item.label}
                        </span>
                        <span className="font-semibold text-[#0e1116]">
                          {item.score.toFixed(1)} / 5
                        </span>
                      </div>
                      <div className="h-[6px] w-full overflow-hidden rounded-[3px] bg-[#efede7]">
                        <div
                          className="h-full rounded-[3px] bg-[#0e1116]"
                          style={{ width: `${(item.score / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  <p className="pt-2 text-[12px] text-[#4a515c]">
                    Each average uses 7 impressions. No strong-signal label yet.
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-6 rounded-[14px] bg-[#e7dffa] p-6">
                  <div>
                    <p className="text-[11px] font-semibold text-[#4a515c]">
                      AUTOMATED / SEPARATE FROM PEOPLE
                    </p>
                    <p className="mt-4 text-[30px] font-semibold leading-[1.1] text-[#0e1116]">
                      92 / 100
                    </p>
                  </div>

                  <div>
                    <h3 className="text-[18px] font-semibold text-[#0e1116]">
                      Automated speed
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.45] text-[#4a515c]">
                      Desktop test &middot; 18 Jun 2026. Not part of the overall
                      human rating.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSpeedRan(true)}
                    className="h-[48px] w-full"
                  >
                    {speedRan ? "Speed test queued" : "Run speed test again"}
                  </Button>
                </div>
              </div>
            </>
          )}

          <p className="text-[12px] text-[#4a515c]">
            Verified = signed in with Google, not an endorsement. Repeat
            submissions update one entry per reviewer per round.
          </p>
        </main>
      </div>
    );
  }

  return (
    <WorkspaceShell activeNav="insights" mobileHeader={mobileHeader}>
      <div className="mx-auto max-w-[1216px] px-6 py-2 sm:px-10 lg:px-8 lg:pt-8 lg:pb-0 xl:pl-[48px] xl:pr-[56px]">
        <div className="mb-5 hidden lg:flex items-center">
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
          <Button variant="outline" asChild className="h-[44px]">
            <Link href={`/projects/${project.id}/round`}>Start new round</Link>
          </Button>
        </div>

        <div className="mt-6 lg:mt-0 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="max-w-[380px] text-[30px] font-semibold leading-[1.15] text-[#0e1116] lg:text-[44px]">
              {project.name}
            </h1>
            <p className="mt-2.5 lg:mt-[22px] text-[11px] font-normal text-[#4a515c] lg:text-[13px]">
              <span className="lg:hidden">
                {project.domain} &middot; {project.type}
              </span>
              <span className="hidden lg:inline">
                {project.domain}&nbsp;&nbsp;/&nbsp;&nbsp;{project.type}
                &nbsp;&nbsp;/&nbsp;&nbsp;Collected over {project.daysCollecting}{" "}
                days
              </span>
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-3 pt-2">
            <Button variant="accent" asChild className="h-[44px] w-[192px]">
              <Link href={`/projects/${project.id}/round`}>
                Start new round
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                handleCopy(
                  "share-top",
                  `${typeof window !== "undefined" ? window.location.origin : ""}/review/${project.slug}/bridge`
                )
              }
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

        <div className="mt-4 flex items-center justify-between gap-2 lg:hidden">
          {["v1", "v2 · current", "v3"].map((chip) => {
            const key = chip.split(" ")[0];
            const active = selectedRound === key;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setSelectedRound(key)}
                className={cn(
                  "h-[25px] rounded-[12px] px-3 text-[10px] font-medium",
                  active
                    ? "bg-[#0e1116] text-white"
                    : "bg-white text-[#0e1116]"
                )}
              >
                {chip}
              </button>
            );
          })}
          {viewMode === "full" && (
            <span className="inline-flex h-[25px] items-center rounded-[12px] bg-[#d8f36a] px-3 text-[10px] font-medium text-[#0e1116]">
              Strong signal
            </span>
          )}
        </div>

        {viewMode === "full" && (
          <div className="mt-5 lg:mt-[30px] space-y-8">
            <div className="lg:hidden space-y-4">
              <div className="rounded-[18px] bg-[#d8f36a] p-5 text-[#0e1116]">
                <p className="text-[10px] font-semibold">OVERALL IMPRESSION</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[60px] font-semibold leading-none">
                      {project.overallScore.toFixed(1)}
                    </span>
                    <span className="text-[20px] font-normal">/ 5</span>
                  </div>
                  <span className="text-[13px] font-semibold">+0.6 vs v1</span>
                </div>
                <p className="mt-3 text-[10px] font-normal">
                  {project.totalImpressions} total &middot;{" "}
                  {project.verifiedImpressions} verified &middot;{" "}
                  {project.daysCollecting} days
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-[12px] bg-white p-3">
                  <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                    {project.approvalRate}%
                  </p>
                  <p className="mt-2 text-[10px] text-[#4a515c]">Approval</p>
                </div>
                <div className="rounded-[12px] bg-white p-3">
                  <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                    {project.verifiedImpressions}/{project.totalImpressions}
                  </p>
                  <p className="mt-2 text-[10px] text-[#4a515c]">Verified</p>
                </div>
                <div className="rounded-[12px] bg-white p-3">
                  <p className="text-[24px] font-semibold leading-[1.2] text-[#0e1116]">
                    {project.totalImpressions}
                  </p>
                  <p className="mt-2 text-[10px] text-[#4a515c]">Total</p>
                </div>
              </div>
            </div>

            <div className="hidden lg:grid grid-cols-3 gap-4">
              <div className="rounded-[16px] bg-[#0e1116] p-6 text-white">
                <p className="text-[10px] font-semibold text-[#d8f36a]">
                  OVERALL SCORE
                </p>
                <p className="mt-2 text-[49px] font-semibold leading-[1.2]">
                  {project.overallScore.toFixed(1)} / 5
                </p>
                <p className="mt-4 text-[12px] text-white">
                  Automated speed: {project.speedScore ?? 92}/100 &middot; sample
                </p>
                <p className="mt-3 text-[11px] font-medium text-[#d8f36a]">
                  +0.6 vs v1
                </p>
              </div>

              <div className="rounded-[16px] bg-white p-6">
                <p className="text-[10px] font-semibold text-[#4a515c]">
                  APPROVAL RATE
                </p>
                <p className="mt-2 text-[49px] font-semibold leading-[1.2] text-[#0e1116]">
                  {project.approvalRate}%
                </p>
                <p className="mt-4 text-[12px] text-[#4a515c]">
                  37 of {project.totalImpressions} rated Overall 4 or 5
                </p>
                <p className="mt-3 text-[11px] font-medium text-[#0f7b55]">
                  Overall approval
                </p>
              </div>

              <div className="rounded-[16px] bg-white p-6">
                <p className="text-[10px] font-semibold text-[#4a515c]">
                  TOTAL IMPRESSIONS
                </p>
                <p className="mt-2 text-[49px] font-semibold leading-[1.2] text-[#0e1116]">
                  {project.totalImpressions}
                </p>
                <p className="mt-4 text-[12px] text-[#4a515c]">
                  {project.verifiedImpressions} verified &middot; included in
                  total
                </p>
                <p className="mt-3 text-[11px] font-medium text-[#0f7b55]">
                  Strong Signal &middot; 30+ reviews
                </p>
              </div>
            </div>

            <div>
              <h2 className="hidden lg:block text-[25px] font-semibold text-[#0e1116]">
                Compare the ratings
              </h2>

              <div className="mt-0 lg:mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_394px]">
                <div className="rounded-[16px] bg-white p-5 lg:p-6">
                  <h3 className="text-[22px] font-semibold text-[#0e1116] lg:text-[18px]">
                    <span className="lg:hidden">Compare the ratings</span>
                    <span className="hidden lg:inline">
                      The details behind the score
                    </span>
                  </h3>
                  <p className="mt-1.5 text-[11px] text-[#4a515c] lg:text-[12px]">
                    <span className="lg:hidden">
                      Average score &middot; approval rated 4 or 5
                    </span>
                    <span className="hidden lg:inline">
                      Average score / approval = share rating 4 or 5
                    </span>
                  </p>

                  <div className="mt-6 lg:mt-7 space-y-5 lg:space-y-[34px]">
                    {LUMEN_PILLARS.map((pillar) => (
                      <div
                        key={pillar.label}
                        className="flex flex-col gap-2 lg:grid lg:grid-cols-[150px_184px_48px_48px_72px_1fr] lg:items-center lg:gap-3"
                      >
                        <div className="flex items-center justify-between lg:contents">
                          <span className="text-[12px] font-medium text-[#0e1116] lg:text-[13px]">
                            {pillar.label}
                          </span>
                          <span className="text-[14px] font-semibold text-[#0e1116] lg:hidden">
                            {pillar.score.toFixed(1)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 lg:contents">
                          <div className="h-[5px] flex-1 overflow-hidden rounded-[4px] bg-[#f5f4f0] lg:h-[8px] lg:bg-[#efede7]">
                            <div
                              className={cn(
                                "h-full rounded-[4px]",
                                pillar.highlightLilac
                                  ? "bg-[#e7dffa]"
                                  : "bg-[#0e1116] lg:bg-[#d8f36a]"
                              )}
                              style={{ width: `${(pillar.score / 5) * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-[#4a515c] lg:hidden">
                            {pillar.approval}%
                          </span>
                        </div>

                        <span className="hidden lg:inline text-[19px] font-semibold text-[#0e1116]">
                          {pillar.score.toFixed(1)}
                        </span>
                        <span className="hidden lg:inline text-[12px] font-medium text-[#4a515c]">
                          {pillar.approval}%
                        </span>
                        <span className="hidden lg:inline-flex items-center gap-1 text-[11px] text-[#4a515c]">
                          <span>{pillar.previousScore.toFixed(1)}</span>
                          <RightArrowGlyph className="size-[9px]" />
                          <span>{pillar.score.toFixed(1)}</span>
                        </span>
                        <span className="hidden lg:inline text-[11px] font-medium text-[#0f7b55]">
                          {pillar.deltaPercent}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[16px] bg-[#e7dffa] p-5 lg:p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[21px] font-semibold leading-[1.2] text-[#0e1116] lg:text-[25px]">
                      <span className="lg:hidden">Compare device scores.</span>
                      <span className="hidden lg:inline">
                        Compare scores
                        <br /> by device.
                      </span>
                    </h3>
                    <p className="mt-2 text-[12px] text-[#4a515c]">
                      <span className="lg:hidden">
                        Responsiveness is 0.6 lower on mobile.
                      </span>
                      <span className="hidden lg:inline">
                        Responsiveness &middot; mean score
                      </span>
                    </p>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-[#0e1116] lg:text-[12px]">
                          <span className="lg:hidden">Desktop &middot; n=23</span>
                          <span className="hidden lg:inline">
                            Desktop &middot; n = 23
                          </span>
                        </span>
                        <span className="hidden lg:inline text-[22px] font-semibold text-[#0e1116]">
                          4.5
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-3 lg:block">
                        <div className="h-[7px] flex-1 overflow-hidden rounded-[4px] bg-white">
                          <div className="h-full w-[90%] rounded-[4px] bg-[#0e1116]" />
                        </div>
                        <span className="lg:hidden text-[14px] font-semibold text-[#0e1116]">
                          4.5
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-[#0e1116] lg:text-[12px]">
                          <span className="lg:hidden">Mobile &middot; n=19</span>
                          <span className="hidden lg:inline">
                            Mobile &middot; n = 19
                          </span>
                        </span>
                        <span className="hidden lg:inline text-[22px] font-semibold text-[#0e1116]">
                          3.9
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-3 lg:block">
                        <div className="h-[7px] flex-1 overflow-hidden rounded-[4px] bg-white">
                          <div className="h-full w-[78%] rounded-[4px] bg-[#0e1116]" />
                        </div>
                        <span className="lg:hidden text-[14px] font-semibold text-[#0e1116]">
                          3.9
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 text-[10px] text-[#4a515c] lg:text-[13px] lg:font-medium lg:text-[#0e1116]">
                    <p className="lg:hidden">
                      Automated speed: 92/100 &middot; sample, not a rating
                    </p>
                    <div className="hidden lg:block">
                      <p>Mobile scores 0.6 lower than desktop.</p>
                      <p>UX: desktop 4.5 / mobile 4.3</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="hidden lg:grid mt-5 grid-cols-[1fr_auto] items-center gap-8 rounded-[16px] bg-white lg:px-7 lg:py-8">
                <div>
                  <h3 className="text-[18px] font-semibold text-[#0e1116]">
                    From link visit to submission.
                  </h3>
                  <p className="mt-2 text-[13px] text-[#4a515c]">
                    25% of visits became an impression
                  </p>
                </div>

                <div className="flex items-center lg:gap-14 xl:gap-20 lg:pr-10">
                  <div>
                    <p className="text-[35px] font-semibold text-[#0e1116]">
                      168
                    </p>
                    <p className="text-[11px] text-[#4a515c]">Link visits</p>
                  </div>
                  <RightArrowGlyph className="size-[15px] text-[#4a515c]" />
                  <div>
                    <p className="text-[35px] font-semibold text-[#0e1116]">
                      121
                    </p>
                    <p className="text-[11px] text-[#4a515c]">Project opened</p>
                  </div>
                  <RightArrowGlyph className="size-[15px] text-[#4a515c]" />
                  <div>
                    <p className="text-[35px] font-semibold text-[#0e1116]">
                      42
                    </p>
                    <p className="text-[11px] text-[#4a515c]">
                      Impressions submitted
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="hidden lg:block text-[25px] font-semibold text-[#0e1116]">
                Tags and optional notes
              </h2>
              <div className="lg:hidden">
                <h2 className="text-[22px] font-semibold text-[#0e1116]">
                  Optional reviewer notes.
                </h2>
                <p className="mt-1 text-[11px] text-[#4a515c]">
                  Signed-in reviews are marked verified
                </p>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[388px_1fr]">
                <div className="hidden lg:flex lg:flex-col rounded-[16px] bg-white p-5">
                  <h3 className="text-[18px] font-semibold text-[#0e1116]">
                    What keeps coming up
                  </h3>
                  <p className="mt-1.5 text-[12px] text-[#4a515c]">
                    Share of 42 reviewers
                  </p>

                  <div className="mt-5 flex flex-1 flex-col justify-between gap-3">
                    {LUMEN_TAGS.map((tag) => (
                      <div key={tag.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="font-medium text-[#0e1116]">
                            {tag.label}
                          </span>
                          <span className="font-semibold text-[#0e1116]">
                            {tag.percent}%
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
                    ))}
                  </div>
                </div>

                <div className="space-y-3 lg:rounded-[16px] lg:bg-white lg:p-5">
                  <div className="hidden lg:block">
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
                  </div>

                  <div className="lg:hidden space-y-3">
                    {LUMEN_NOTES.slice(0, 2).map((note) => (
                      <div
                        key={note.id}
                        className="rounded-[12px] bg-white p-4"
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
                        <p className="mt-2 text-[12px] font-medium text-[#0e1116]">
                          {note.positive}
                        </p>
                        <p className="mt-3 text-[11px] font-normal text-[#4a515c]">
                          Improve: {note.improve}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="hidden lg:block lg:divide-y lg:divide-[#e4e2db]">
                    {filteredNotes.map((note) => {
                      const isFlagged = flaggedNotes.includes(note.id);
                      return (
                        <div
                          key={note.id}
                          className="lg:px-0 lg:py-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-start gap-1.5 text-[9px] font-semibold text-[#4a515c]">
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
                          <p className="mt-1.5 text-[11px] font-normal text-[#0e1116]">
                            +&nbsp;&nbsp;{note.positive}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#4a515c]">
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

            <div>
              <h2 className="hidden lg:block text-[25px] font-semibold text-[#0e1116]">
                Share results you control
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_394px] lg:items-start">
                <div className="hidden lg:flex flex-col justify-between rounded-[16px] bg-[#0e1116] p-6 text-white">
                  <div>
                    <p className="text-[11px] font-semibold text-[#d8f36a]">
                      NUMBERS YOU CAN QUOTE
                    </p>
                    <p className="mt-2 text-[12px] text-white">
                      Computed from this round. Quotes unlock at 10
                      impressions.
                    </p>

                    <div className="mt-6 lg:mt-7 space-y-4 lg:space-y-[24px]">
                      {QUOTABLE_CLAIMS.map((claim, index) => {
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
                              className="shrink-0 text-[11px] font-medium text-[#d8f36a] hover:underline cursor-pointer"
                            >
                              {copiedKey === key ? "Copied" : "Copy"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <p className="mt-6 lg:mt-7 text-[10px] text-[#d8f36a]">
                    Mobile comparison: v1 n=14 / v2 n=19. Other claims use n=42.
                  </p>
                </div>

                <div className="rounded-[18px] bg-[#0e1116] p-5 text-white lg:rounded-[16px] lg:bg-[#d8f36a] lg:p-6 lg:text-[#0e1116] lg:min-h-[396px] lg:flex lg:flex-col lg:justify-between">
                  <div>
                    <p className="hidden lg:block text-[11px] font-semibold">
                      PUBLIC PROOF CARD
                    </p>
                    <p className="hidden lg:block mt-2 text-[19px] font-semibold">
                      {project.name}
                    </p>
                    <p className="hidden lg:block mt-4 text-[52px] font-semibold leading-none">
                      {project.overallScore.toFixed(1)} / 5
                    </p>
                    <p className="hidden lg:block mt-4 text-[13px] font-medium">
                      {project.totalImpressions} total &middot;{" "}
                      {project.verifiedImpressions} verified &middot; Round{" "}
                      {project.round}
                    </p>
                    <p className="hidden lg:block mt-2 text-[12px]">
                      Read-only. Share in a portfolio or pitch.
                    </p>

                    <div className="lg:hidden space-y-3">
                      <h3 className="text-[26px] font-semibold leading-[1.2]">
                        Read-only results.
                        <br />
                        You control sharing.
                      </h3>
                      <p className="text-[16px] font-medium leading-[1.35]">
                        &ldquo;88% of reviewers rated this project 4/5 or higher
                        overall.&rdquo;
                      </p>
                      <p className="text-[11px]">
                        37 of 42 reviewers &middot; Round {project.round}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        handleCopy(
                          "proof-link",
                          `${typeof window !== "undefined" ? window.location.origin : ""}/proof/${project.slug}`
                        )
                      }
                      className="h-[44px] bg-[#d8f36a] border-0 lg:bg-white lg:border lg:border-[#e4e2db]"
                    >
                      {copiedKey === "proof-link" ? (
                        "Link copied"
                      ) : (
                        <>
                          <span className="lg:hidden">Share public proof</span>
                          <span className="hidden lg:inline">Copy link</span>
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      asChild
                      className="hidden lg:inline-flex h-[44px]"
                    >
                      <Link href={`/proof/${project.slug}#proof-card`}>
                        Download image
                      </Link>
                    </Button>
                  </div>

                  <Button
                    variant="outline"
                    asChild
                    className="mt-3 h-[44px] w-full"
                  >
                    <Link
                      href={`/proof/${project.slug}`}
                      className="inline-flex items-center justify-center gap-2"
                    >
                      <span>View public results</span>
                      <UpRightArrowGlyph className="size-[10px]" />
                    </Link>
                  </Button>

                    <p className="mt-4 flex flex-wrap items-center gap-1.5 text-[10px] text-white lg:hidden">
                      <span>168 link visits</span>
                      <RightArrowGlyph className="size-[9px]" />
                      <span>121 opened</span>
                      <RightArrowGlyph className="size-[9px]" />
                      <span>42 rated</span>
                    </p>
                  </div>
                </div>
              </div>

              <p className="hidden lg:block mt-5 lg:mt-6 text-[11px] text-[#4a515c]">
                Verified = signed in · One review per project / round; repeats
                update it · Flag suspicious entries to exclude from stats.
              </p>
            </div>
          </div>
        )}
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
