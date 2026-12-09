import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ImpressionLogo } from "@/components/shared/impression-logo";
import { BrandHeader } from "@/components/shared/brand-header";
import {
  CheckGlyph,
  RightArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import { LUMEN_PILLARS, getProjectByIdOrSlug } from "@/lib/mock-data";

async function PublicProofContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectByIdOrSlug(slug);

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader
        rightLabel="PUBLIC RESULTS"
        surface="white"
        borderBottom={false}
      />

      <main className="mx-auto max-w-[1088px] px-6 py-10 sm:py-14 space-y-6">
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
            Published results &middot; Round 02
          </p>
          <p className="text-[13px] font-normal text-[#4a515c]">
            Selected by the project owner. Reviewer notes remain private.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-[16px] bg-[#0e1116] p-6 text-white">
            <p className="text-[11px] font-semibold text-white">
              HUMAN IMPRESSIONS / ROUND 02
            </p>
            <p className="text-[56px] font-semibold leading-[1.1] sm:text-[80px]">
              {project.overallScore.toFixed(1)} / 5
            </p>
            <p className="text-[15px] font-medium text-white">
              {project.totalImpressions} total impressions &middot;{" "}
              {project.verifiedImpressions} verified
            </p>
            <div className="pt-2">
              <p className="text-[18px] font-semibold text-white">
                {project.approvalRate}% rated Overall 4 or 5
              </p>
              <p className="mt-1 text-[13px] text-white">
                37 of {project.totalImpressions} reviewers
              </p>
            </div>
          </div>

          <div className="rounded-[16px] bg-white p-6 space-y-4">
            <h2 className="text-[22px] font-semibold text-[#0e1116]">
              The ratings behind the average
            </h2>

            {LUMEN_PILLARS.map((pillar) => (
              <div key={pillar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="font-medium text-[#0e1116]">
                    {pillar.label}
                  </span>
                  <span className="font-semibold text-[#0e1116]">
                    {pillar.score.toFixed(1)} / 5
                  </span>
                </div>
                <div className="h-[6px] w-full overflow-hidden rounded-[3px] bg-[#efede7]">
                  <div
                    className="h-full rounded-[3px] bg-[#0e1116]"
                    style={{ width: `${(pillar.score / 5) * 100}%` }}
                  />
                </div>
                <p className="text-[12px] text-[#4a515c]">
                  {pillar.approval}% rated 4 or 5
                </p>
              </div>
            ))}

            <p className="pt-1 text-[12px] text-[#4a515c]">
              Each average and approval rate uses {project.totalImpressions}{" "}
              impressions. Percentages are rounded.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-[16px] bg-[#e7dffa] p-6 space-y-3">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0e1116]">
              <span>ROUND 01</span>
              <RightArrowGlyph className="size-[9px]" />
              <span>ROUND 02</span>
            </p>
            <p className="flex items-center gap-2 text-[32px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[36px]">
              <span>3.9</span>
              <RightArrowGlyph className="size-[22px] sm:size-[26px]" />
              <span>4.5 / 5</span>
            </p>
            <p className="text-[17px] font-semibold text-[#0e1116]">
              +0.6 points overall
            </p>
            <div className="text-[14px] text-[#0e1116]">
              <p>Round 01: 28 impressions</p>
              <p>Round 02: 42 impressions</p>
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
              92 / 100
            </p>
            <p className="text-[17px] font-semibold text-[#0e1116]">
              Desktop speed test
            </p>
            <p className="text-[13px] text-[#4a515c]">
              18 Jun 2026 &middot; Example project data
            </p>
            <p className="text-[14px] text-[#4a515c]">
              This automated test is separate from human ratings and never
              included in the 4.5 average.
            </p>
          </div>
        </div>

        <div className="rounded-[16px] bg-white p-6 space-y-3">
          <h2 className="text-[20px] font-semibold text-[#0e1116]">
            Transparent counts. Useful context.
          </h2>
          <p className="text-[14px] text-[#4a515c]">
            Verified means signed in with Google, not an endorsement. The{" "}
            {project.verifiedImpressions} verified impressions are included in
            the {project.totalImpressions} total.
          </p>
          <p className="text-[13px] text-[#4a515c]">
            One current impression per reviewer per round. Owners can exclude
            flagged entries. This round has 42 included entries and 1 excluded
            entry, not counted in scores or totals.
          </p>
        </div>

        <section
          id="proof-card"
          className="rounded-[20px] border border-[#e4e2db] bg-[#f5f4f0] p-6 sm:p-10 space-y-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ImpressionLogo href="/" compact />
            <span className="inline-flex h-[38px] items-center gap-2 rounded-[20px] bg-[#d8f36a] px-5 text-[12px] font-semibold text-[#0e1116]">
              <CheckGlyph className="size-[11px]" />
              <span>
                Strong Signal &middot; Round {project.round}
              </span>
            </span>
          </div>

          <div>
            <p className="text-[11px] font-semibold text-[#4a515c]">
              PROJECT RATINGS. ROUND-BY-ROUND PROGRESS.
            </p>
            <h2 className="mt-2 text-[28px] font-semibold text-[#0e1116] sm:text-[34px]">
              {project.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[440px_1fr] lg:items-center">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-[96px] font-semibold leading-none text-[#0e1116] sm:text-[134px]">
                  {project.overallScore.toFixed(1)}
                </span>
                <span className="text-[28px] font-medium text-[#4a515c] sm:text-[36px]">
                  / 5
                </span>
              </div>
              <p className="mt-4 text-[16px] font-medium text-[#0e1116]">
                {project.totalImpressions} total impressions &middot;{" "}
                {project.verifiedImpressions} verified
              </p>
            </div>

            <div className="space-y-5">
              {LUMEN_PILLARS.map((pillar) => (
                <div
                  key={pillar.label}
                  className="grid grid-cols-[120px_1fr_44px_52px] items-center gap-3"
                >
                  <span className="text-[14px] font-medium text-[#0e1116]">
                    {pillar.label}
                  </span>
                  <div className="h-[9px] overflow-hidden rounded-[5px] bg-[#e4e2db]">
                    <div
                      className="h-full rounded-[5px] bg-[#0e1116]"
                      style={{ width: `${(pillar.score / 5) * 100}%` }}
                    />
                  </div>
                  <span className="text-[20px] font-semibold text-[#0e1116]">
                    {pillar.score.toFixed(1)}
                  </span>
                  <span className="text-[11px] text-[#4a515c]">
                    {pillar.approval}% 4+
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#e4e2db] pt-6 space-y-5">
            <p className="text-[20px] font-medium text-[#0e1116] sm:text-[24px]">
              &ldquo;93% of reviewers scored the UI 4/5 or higher.&rdquo;
            </p>
            <div className="flex flex-col gap-2 text-[11px] text-[#4a515c] sm:flex-row sm:items-center sm:justify-between">
              <span>
                {project.verifiedImpressions} signed-in reviews are verified
                &middot; included in {project.totalImpressions} total
              </span>
              <Link
                href={`/proof/${project.slug}`}
                className="inline-flex items-center gap-1.5 font-medium hover:text-[#0e1116]"
              >
                <span>impression.app/proof/{project.slug}</span>
                <UpRightArrowGlyph className="size-[9px]" />
              </Link>
            </div>
          </div>
        </section>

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
