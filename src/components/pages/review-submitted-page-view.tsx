"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import { CheckGlyph } from "@/components/shared/glyphs";
import { formatRoundLabel, useStoredProject } from "@/lib/project-store";

function ReviewSubmittedContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const searchParams = useSearchParams();
  const project = useStoredProject(slug);

  const scoreParam = searchParams.get("score");
  const roundParam = searchParams.get("round");
  const verifiedParam = searchParams.get("verified");

  const displayScore = scoreParam ? Number(scoreParam) : 4;
  const displayRoundNumber = roundParam
    ? Number(roundParam)
    : project.currentRoundNumber;
  const roundLabel = formatRoundLabel(displayRoundNumber);
  const isVerified = verifiedParam === "1" || project.requireGoogleToSubmit;

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader rightLabel="PROJECT REVIEW" />

      <main className="mx-auto max-w-[680px] px-6 py-10 sm:py-14 space-y-6">
        <p className="text-[13px] font-medium leading-[1.45] text-[#4a515c]">
          {project.name} &middot; {roundLabel}
        </p>

        <div className="rounded-[8px] bg-[#dff3ea] p-3">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold leading-[1.45] text-[#0f7b55]">
            <CheckGlyph className="size-[10px]" />
            <span>IMPRESSION SAVED</span>
          </p>
        </div>

        <h1 className="text-[36px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[46px]">
          Thanks for your
          <br />
          fresh perspective.
        </h1>

        <p className="text-[15px] font-normal leading-[1.45] text-[#4a515c] sm:text-[16px]">
          Your ratings and notes have been saved for the project owner.
        </p>

        <div className="rounded-[16px] bg-[#0e1116] p-6 text-white space-y-4">
          <p className="text-[11px] font-semibold leading-[1.45] text-white">
            {project.name.toUpperCase()} / {roundLabel.toUpperCase()}
          </p>
          <p className="text-[52px] font-semibold leading-[1.1] sm:text-[64px]">
            {Number.isFinite(displayScore) ? displayScore : 4} / 5
          </p>
          <p className="text-[14px] font-normal leading-[1.45] text-white">
            Your overall impression
          </p>
          <div className="rounded-[8px] bg-[#dff3ea] p-3">
            <p className="inline-flex items-center gap-2 text-[12px] font-semibold leading-[1.45] text-[#0f7b55]">
              <CheckGlyph className="size-[11px]" />
              <span>
                {isVerified ? "Verified impression" : "Impression saved"}{" "}
                &middot; All 5 ratings saved
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="accent" asChild className="h-[48px] flex-1">
            <Link href={`/review/${project.slug}`}>
              Back to project
            </Link>
          </Button>
          <Button variant="outline" asChild className="h-[48px] flex-1">
            <Link href={`/review/${project.slug}`}>Update my impression</Link>
          </Button>
        </div>

        <div className="rounded-[16px] bg-white p-6 space-y-3">
          <h2 className="text-[18px] font-semibold leading-[1.45] text-[#0e1116]">
            Want to change something?
          </h2>
          <p className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
            Updating your review in {roundLabel} replaces this impression. It
            never adds a second entry to the count.
          </p>
        </div>

        <p className="text-[13px] font-normal leading-[1.45] text-[#4a515c]">
          You&rsquo;re all done. You can return to the project or simply close
          this page.
        </p>
      </main>
    </div>
  );
}

export default function ReviewSubmittedPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ReviewSubmittedContent params={params} />
    </Suspense>
  );
}
