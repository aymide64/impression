"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import {
  RightArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import { formatRoundLabel, useStoredProject } from "@/lib/project-store";

function ReviewBridgeContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const project = useStoredProject(slug);

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader
        rightLabel="Explore the project, then rate it."
        borderBottom={false}
      />

      <main className="mx-auto max-w-[1040px] px-6 pb-16 pt-4 sm:pt-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-[24px] bg-white lg:grid-cols-[460px_1fr]">
          <div className="flex flex-col justify-between gap-10 rounded-[24px] bg-[#dff3ea] p-8 sm:p-9">
            <div>
              <p className="text-[30px] font-bold leading-[1.35] text-[#067b58]">
                lumen
              </p>
              <h2 className="mt-10 text-[34px] font-semibold leading-[1.18] text-[#0e1116] sm:mt-[52px] sm:text-[43px]">
                Banking that
                <br />
                keeps up with
                <br />
                how you work.
              </h2>
              <p className="mt-6 text-[17px] font-normal leading-[1.35] text-[#067b58] sm:mt-[26px] sm:text-[18px]">
                Your money.
                <br />A little more in balance.
              </p>
            </div>

            <div className="rounded-[18px] bg-white p-6">
              <p className="text-[10px] font-medium leading-[1.35] text-[#4a515c]">
                TOTAL BALANCE
              </p>
              <p className="mt-2 text-[32px] font-semibold leading-[1.35] text-[#0e1116] sm:text-[35px]">
                $12,480.20
              </p>
            </div>
          </div>

          <div className="flex flex-col p-7 sm:p-10">
            <div>
              <p className="text-[11px] font-semibold leading-[1.35] text-[#4a515c]">
                01 / EXPLORE
              </p>
              <h1 className="mt-3 max-w-[340px] text-[28px] font-semibold leading-[1.18] text-[#0e1116] sm:text-[34px]">
                {project.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-[28px] items-center rounded-[14px] bg-[#f5f4f0] px-3 text-[11px] font-medium text-[#0e1116]">
                  {project.type}
                </span>
                <span className="inline-flex h-[28px] items-center rounded-[14px] bg-[#f5f4f0] px-3 text-[11px] font-medium text-[#0e1116]">
                  {formatRoundLabel(project.currentRoundNumber)}
                </span>
              </div>

              <p className="mt-4 text-[13px] font-normal text-[#4a515c]">
                {project.domain}
              </p>

              <div className="mt-5 rounded-[12px] bg-[#e7dffa] px-4 py-3 text-[#0e1116]">
                <p className="text-[9px] font-semibold leading-[1.35]">
                  THE CREATOR ASKS
                </p>
                <p className="mt-1 text-[13px] font-normal leading-[1.35]">
                  {project.focusNote}
                </p>
              </div>

              <p className="mt-5 max-w-[390px] text-[14px] font-normal leading-[1.4] text-[#4a515c]">
                This project opens in a new tab. Explore it, then return here to
                leave your impression.
              </p>
            </div>

            <div className="mt-6 space-y-3 sm:mt-[28px]">
              <Button variant="accent" asChild className="h-[46px] w-full">
                <Link
                  href={`/review/${project.slug}`}
                  className="inline-flex items-center justify-center gap-2"
                >
                  <span>Open project</span>
                  <UpRightArrowGlyph />
                </Link>
              </Button>
              <Button variant="outline" asChild className="h-[46px] w-full">
                <Link href={`/review/${project.slug}`}>
                  I&rsquo;ve explored it &middot; Leave impression
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <p className="mt-8 flex flex-wrap items-center justify-center gap-3 text-center text-[13px] font-medium leading-[1.35] text-[#0e1116]">
          <span>1&nbsp;&nbsp;Explore the project</span>
          <RightArrowGlyph />
          <span>2&nbsp;&nbsp;Return here</span>
          <RightArrowGlyph />
          <span>3&nbsp;&nbsp;Submit five ratings</span>
        </p>

        <p className="mt-3 text-center text-[12px] font-normal leading-[1.35] text-[#4a515c]">
          Sign in at submission if required. Reviewing again updates this
          round&rsquo;s entry.
        </p>
      </main>
    </div>
  );
}

export default function ReviewBridgePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ReviewBridgeContent params={params} />
    </Suspense>
  );
}
