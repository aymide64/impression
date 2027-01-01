"use client";

import { Suspense, use } from "react";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import {
  RightArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import { formatRoundLabel, useStoredProject } from "@/lib/project-store";

function PublicProofContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const project = useStoredProject(slug);

  const publishedNum =
    project.publishedRoundNumber || project.currentRoundNumber;
  const roundData =
    project.rounds[publishedNum] ??
    project.rounds[project.currentRoundNumber];
  const prevRoundData = publishedNum > 1 ? project.rounds[publishedNum - 1] : undefined;

  const total = roundData?.totalImpressions ?? project.totalImpressions;
  const verified =
    roundData?.verifiedImpressions ?? project.verifiedImpressions;
  const score = roundData?.overallScore ?? project.overallScore;
  const approval = roundData?.approvalRate ?? project.approvalRate;
  const approvedCount =
    roundData?.approvedCount ?? Math.round((approval / 100) * total);
  const pillars = roundData?.pillars ?? [];
  const roundLabel = formatRoundLabel(publishedNum);
  const prevRoundLabel = formatRoundLabel(Math.max(1, publishedNum - 1));
  const speedScore = roundData?.speedScore ?? project.speedScore ?? 92;

  const roundDelta = prevRoundData
    ? Number((score - prevRoundData.overallScore).toFixed(1))
    : null;

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader
        rightLabel="PUBLIC RESULTS"
        surface="white"
        borderBottom={false}
        fullWidthEdge
      />

      <main className="mx-auto max-w-[1088px] px-6 py-10 xl:px-0 lg:py-[56px] space-y-6">
        <p className="text-[11px] font-semibold leading-[1.45] text-[#4a515c]">
          PROJECT RATINGS / READ ONLY
        </p>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[36px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[48px]">
              {project.name}
            </h1>
            <p className="mt-2 text-[14px] font-normal text-[#4a515c]">
              {project.domain} &middot; {project.type}
            </p>
          </div>

          <Button variant="outline" asChild className="h-[48px] sm:w-[200px]">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2"
            >
              <span>View live project</span>
              <UpRightArrowGlyph />
            </a>
          </Button>
        </div>

        <div className="rounded-[10px] bg-[#e7dffa] p-4 space-y-1.5">
          <p className="text-[14px] font-semibold text-[#0e1116]">
            Published results &middot; {roundLabel}
          </p>
          <p className="text-[13px] font-normal text-[#4a515c]">
            Selected by the project owner. Reviewer notes remain private.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
          <div className="flex flex-col gap-4 rounded-[16px] bg-[#0e1116] p-6 text-white">
            <p className="text-[11px] font-semibold text-white">
              HUMAN IMPRESSIONS / {roundLabel.toUpperCase()}
            </p>
            <p className="text-[56px] font-semibold leading-[1.1] sm:text-[80px]">
              {total > 0 ? `${score.toFixed(1)} / 5` : "— / 5"}
            </p>
            <p className="text-[15px] font-medium text-white">
              {total} total impressions &middot; {verified} verified
            </p>
            <p className="text-[18px] font-semibold text-white">
              {approval}% rated Overall 4 or 5
            </p>
            <p className="text-[13px] text-white">
              {approvedCount} of {total} reviewers
            </p>
          </div>

          <div className="rounded-[16px] bg-white p-6 space-y-4">
            <h2 className="text-[22px] font-semibold text-[#0e1116]">
              The ratings behind the average
            </h2>

            {pillars.map((pillar) => (
              <div key={pillar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="font-medium text-[#0e1116]">
                    {pillar.label}
                  </span>
                  <span className="font-semibold text-[#0e1116]">
                    {total > 0 ? `${pillar.score.toFixed(1)} / 5` : "— / 5"}
                  </span>
                </div>
                <div className="h-[6px] w-full overflow-hidden rounded-[3px] bg-[#efede7]">
                  {total > 0 && (
                    <div
                      className="h-full rounded-[3px] bg-[#0e1116]"
                      style={{ width: `${(pillar.score / 5) * 100}%` }}
                    />
                  )}
                </div>
                <p className="text-[12px] text-[#4a515c]">
                  {pillar.approval}% rated 4 or 5
                </p>
              </div>
            ))}

            <p className="pt-1 text-[12px] text-[#4a515c]">
              Each average and approval rate uses {total} impressions.
              Percentages are rounded.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-[16px] bg-[#e7dffa] p-6 space-y-3">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0e1116]">
              <span>
                {(prevRoundData ? prevRoundLabel : "ROUND 01").toUpperCase()}
              </span>
              <RightArrowGlyph className="size-[9px]" />
              <span>{roundLabel.toUpperCase()}</span>
            </p>
            <p className="flex items-center gap-2 text-[32px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[36px]">
              <span>
                {prevRoundData
                  ? prevRoundData.overallScore.toFixed(1)
                  : "3.9"}
              </span>
              <RightArrowGlyph className="size-[22px] sm:size-[26px]" />
              <span>{total > 0 ? `${score.toFixed(1)} / 5` : "— / 5"}</span>
            </p>
            <p className="text-[17px] font-semibold text-[#0e1116]">
              {roundDelta !== null
                ? `${roundDelta >= 0 ? "+" : ""}${roundDelta.toFixed(1)} points overall`
                : "+0.6 points overall"}
            </p>
            <div className="text-[14px] text-[#0e1116]">
              <p>
                {prevRoundData ? prevRoundLabel : "Round 01"}:{" "}
                {prevRoundData ? prevRoundData.totalImpressions : 28}{" "}
                impressions
              </p>
              <p>
                {roundLabel}: {total} impressions
              </p>
            </div>
            <p className="text-[13px] text-[#4a515c]">
              Different reviewer samples; not a controlled comparison.
            </p>
          </div>

          <div className="rounded-[16px] bg-white p-6 space-y-3">
            <p className="text-[11px] font-semibold text-[#4a515c]">
              AUTOMATED / SEPARATE FROM PEOPLE
            </p>
            <p className="text-[32px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[36px]">
              {speedScore} / 100
            </p>
            <p className="text-[17px] font-semibold text-[#0e1116]">
              Desktop speed test
            </p>
            <p className="text-[13px] text-[#4a515c]">
              18 Jun 2026 &middot; Example project data
            </p>
            <p className="text-[14px] text-[#4a515c]">
              This automated test is separate from human ratings and never
              included in the {total > 0 ? score.toFixed(1) : "—"} average.
            </p>
          </div>
        </div>

        <div className="rounded-[16px] bg-white p-6 space-y-4">
          <h2 className="text-[20px] font-semibold text-[#0e1116]">
            Transparent counts. Useful context.
          </h2>
          <p className="text-[14px] text-[#4a515c]">
            Verified means signed in with Google, not an endorsement. The{" "}
            {verified} verified impressions are included in the {total} total.
          </p>
          <p className="text-[13px] text-[#4a515c]">
            One current impression per reviewer per round. Owners can exclude
            flagged entries. This round has {total} included entries and 1
            excluded entry, not counted in scores or totals.
          </p>
        </div>

        <p className="text-[12px] text-[#4a515c]">
          Published by the project owner &middot; Read-only results &middot;
          Example project data
        </p>
      </main>
    </div>
  );
}

export default function PublicProofPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <PublicProofContent params={params} />
    </Suspense>
  );
}
