"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import {
  CheckGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import {
  formatRoundLabel,
  submitProjectImpression,
  useProjectStore,
  useStoredProject,
} from "@/lib/project-store";
import { cn } from "@/lib/utils";

const PILLARS = [
  { key: "ui", label: "UI", defaultValue: 4 },
  { key: "ux", label: "UX", defaultValue: 5 },
  { key: "functionality", label: "Functionality", defaultValue: 4 },
  { key: "responsiveness", label: "Responsiveness", defaultValue: 4 },
  { key: "overall", label: "Overall impression", defaultValue: 4 },
] as const;

const SCALE = [1, 2, 3, 4, 5] as const;

function ReviewerReturnContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const project = useStoredProject(slug);
  const store = useProjectStore();
  const draft = store.drafts[project.slug];

  const [scores, setScores] = useState<Record<string, number>>({
    ui: draft?.ui ?? 4,
    ux: draft?.ux ?? 5,
    functionality: draft?.functionality ?? 4,
    responsiveness: draft?.responsiveness ?? 4,
    overall: draft?.overall ?? 4,
  });
  const [note, setNote] = useState(
    draft?.stoodOut || "Strong type hierarchy and spacing."
  );

  const roundLabel = formatRoundLabel(project.currentRoundNumber);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = submitProjectImpression(project.id, {
      ui: scores.ui,
      ux: scores.ux,
      functionality: scores.functionality,
      responsiveness: scores.responsiveness,
      overall: scores.overall,
      tags: draft?.tags,
      stoodOut: note,
      toImprove: draft?.toImprove,
      verified: true,
      device: draft?.device ?? "Desktop",
      role: draft?.role ?? "Designer",
    });
    router.push(
      `/review/${project.slug}/submitted?score=${result.overall}&round=${result.roundNumber}&verified=1`
    );
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader
        rightLabel="PROJECT REVIEW"
        surface="white"
        borderBottom={false}
        fullWidthEdge
      />

      <main className="mx-auto max-w-[1088px] px-6 xl:px-0 pb-[48px] pt-[40px] space-y-6">
        <div className="rounded-[10px] bg-[#dff3ea] p-4">
          <p className="inline-flex items-center gap-2 text-[16px] font-semibold leading-[1.45] text-[#0f7b55]">
            <CheckGlyph className="size-[13px]" />
            <span>Signed in. Your draft is right here.</span>
          </p>
          <p className="mt-1 text-[13px] font-normal leading-[1.45] text-[#0e1116]">
            You&rsquo;re back on {project.name}. Nothing has been submitted yet.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          <div className="space-y-5">
            <h1 className="max-w-[340px] text-[36px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[44px]">
              {project.name}
            </h1>
            <p className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
              {project.domain} &middot; {roundLabel}
            </p>

            <div className="rounded-[12px] bg-[#e7dffa] p-5">
              <p className="text-[11px] font-semibold leading-[1.45] text-[#0e1116]">
                THE OWNER WOULD LOVE FEEDBACK ON
              </p>
              <p className="mt-2.5 text-[18px] font-semibold leading-[1.45] text-[#0e1116]">
                {project.focusNote}
              </p>
            </div>

            <Button variant="outline" asChild className="h-[48px] w-full">
              <Link
                href={`/review/${project.slug}/bridge`}
                className="inline-flex items-center justify-center gap-2"
              >
                <span>Open project</span>
                <UpRightArrowGlyph />
              </Link>
            </Button>

            <p className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
              Explore the project, then return to finish this review. You stay
              on the same project, not a dashboard.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[16px] bg-white p-6 sm:p-7 space-y-5"
          >
            <h2 className="text-[24px] font-semibold leading-[1.35] text-[#0e1116]">
              Your impression
            </h2>
            <p className="text-[13px] font-medium leading-[1.45] text-[#0f7b55]">
              5 of 5 rated &middot; Google connected
            </p>

            <div className="space-y-4">
              {PILLARS.map((pillar) => {
                const current = scores[pillar.key];
                return (
                  <div key={pillar.key} className="space-y-2">
                    <p className="text-[14px] font-semibold leading-[1.45] text-[#0e1116]">
                      {pillar.label}
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {SCALE.map((value) => {
                        const active = current === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() =>
                              setScores((prev) => ({
                                ...prev,
                                [pillar.key]: value,
                              }))
                            }
                            className={cn(
                              "h-[44px] rounded-[7px] text-[14px] font-semibold leading-[1.45] transition-colors cursor-pointer",
                              active
                                ? "bg-[#0e1116] text-white"
                                : "bg-[#efede7] text-[#0e1116] hover:bg-[#e4e2db]"
                            )}
                          >
                            {value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="preserved-note"
                className="block text-[13px] font-semibold leading-[1.45] text-[#0e1116]"
              >
                Your note &middot; Optional
              </label>
              <textarea
                id="preserved-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full resize-none rounded-[8px] bg-[#f5f4f0] p-3.5 text-[14px] leading-[1.45] text-[#0e1116] min-h-[50px] [field-sizing:content] focus:outline-none focus:ring-2 focus:ring-[#0e1116]/30"
              />
            </div>

            <Button type="submit" variant="accent" className="h-[48px] w-full">
              Submit impression
            </Button>

            <p className="text-[12px] font-normal leading-[1.45] text-[#4a515c]">
              This submission will be marked Verified. One impression per
              reviewer per round; a repeat replaces your previous entry.
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function ReviewerReturnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ReviewerReturnContent params={params} />
    </Suspense>
  );
}
