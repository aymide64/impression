"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import { LeftArrowGlyph } from "@/components/shared/glyphs";
import {
  formatRoundLabel,
  startProjectNewRound,
  useStoredProject,
  type StoredProject,
} from "@/lib/project-store";

function StartNewRoundContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const project = useStoredProject(id);

  return (
    <StartNewRoundInner
      key={`${project.id}-${project.currentRoundNumber}`}
      project={project}
    />
  );
}

function StartNewRoundInner({ project }: { project: StoredProject }) {
  const router = useRouter();
  const currentRoundNumber = project.currentRoundNumber;
  const nextRoundNumber = currentRoundNumber + 1;
  const currentRoundLabel = formatRoundLabel(currentRoundNumber);
  const nextRoundLabel = formatRoundLabel(nextRoundNumber);
  const currentRoundSnapshot = project.rounds[currentRoundNumber];
  const currentScore =
    currentRoundSnapshot?.overallScore ?? project.overallScore;
  const currentTotal =
    currentRoundSnapshot?.totalImpressions ?? project.totalImpressions;
  const currentVerified =
    currentRoundSnapshot?.verifiedImpressions ?? project.verifiedImpressions;

  const [roundName, setRoundName] = useState(nextRoundLabel);
  const [changesNote, setChangesNote] = useState(
    "Updated mobile navigation and tap targets"
  );

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    startProjectNewRound(project.id, { roundName, changesNote });
    router.push(`/projects/${project.id}/analytics`);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader
        rightLabel="PROJECT WORKSPACE"
        surface="white"
        borderBottom={false}
      />

      <main className="mx-auto max-w-[1088px] px-6 py-10 sm:py-14 space-y-6">
        <Link
          href={`/projects/${project.id}/analytics`}
          className="inline-flex items-center gap-2 text-[13px] font-medium leading-[1.45] text-[#4a515c] hover:text-[#0e1116]"
        >
          <LeftArrowGlyph />
          <span>{project.name} / Analytics</span>
        </Link>

        <h1 className="text-[36px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[48px]">
          Ready for {nextRoundLabel.toLowerCase()}?
        </h1>

        <p className="text-[15px] font-normal leading-[1.45] text-[#4a515c] sm:text-[16px]">
          Start a fresh set of impressions after your updates. Your previous
          results stay intact.
        </p>

        <div className="rounded-[16px] bg-[#0e1116] p-6 text-white space-y-3">
          <p className="text-[11px] font-semibold leading-[1.45]">
            {currentRoundLabel.toUpperCase()} / CURRENTLY COLLECTING
          </p>
          <p className="text-[44px] font-semibold leading-[1.1] sm:text-[56px]">
            {currentTotal > 0 ? `${currentScore.toFixed(1)} / 5` : "— / 5"}
          </p>
          <p className="text-[14px] font-normal text-white">
            {currentTotal} total impressions &middot; {currentVerified} verified
          </p>
          <p className="pt-1 text-[18px] font-semibold">
            Retained in your round history
          </p>
          <p className="text-[14px] font-normal text-white">
            Ratings, notes and counts stay available. {currentRoundLabel} stops
            collecting only when you confirm.
          </p>
        </div>

        <form
          onSubmit={handleConfirm}
          className="rounded-[16px] bg-white p-6 space-y-5"
        >
          <div className="space-y-2">
            <label
              htmlFor="round-name"
              className="block text-[13px] font-semibold text-[#0e1116]"
            >
              Round name
            </label>
            <input
              id="round-name"
              type="text"
              required
              value={roundName}
              onChange={(e) => setRoundName(e.target.value)}
              className="w-full rounded-[8px] border border-[#e4e2db] bg-[#f5f4f0] p-3.5 text-[14px] text-[#0e1116] focus:outline-none focus:ring-2 focus:ring-[#0e1116]/30"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="round-changes"
              className="block text-[13px] font-semibold text-[#0e1116]"
            >
              What changed? &middot; Optional
            </label>
            <textarea
              id="round-changes"
              rows={2}
              value={changesNote}
              onChange={(e) => setChangesNote(e.target.value)}
              className="w-full resize-none rounded-[8px] border border-[#e4e2db] bg-[#f5f4f0] p-3.5 text-[14px] leading-[1.45] text-[#0e1116] min-h-[70px] lg:min-h-[50px] [field-sizing:content] focus:outline-none focus:ring-2 focus:ring-[#0e1116]/30"
            />
          </div>

          <div className="rounded-[10px] bg-[#f5f4f0] p-4 space-y-2.5">
            <h2 className="text-[17px] font-semibold text-[#0e1116]">
              What happens next
            </h2>
            <ul className="space-y-1 text-[14px] text-[#4a515c]">
              <li>&bull; {roundName} starts at 0 impressions.</li>
              <li>&bull; Your existing review link stays the same.</li>
              <li>&bull; New submissions go to {roundName}.</li>
              <li>&bull; Your project settings carry over.</li>
            </ul>
          </div>

          <p className="text-[14px] font-medium text-[#0e1116]">
            Your public page stays on {currentRoundLabel} until you choose to
            publish the new round.
          </p>

          <Button type="submit" variant="accent" className="h-[48px] w-full">
            Start {nextRoundLabel.toLowerCase()}
          </Button>
          <Button variant="outline" asChild className="h-[48px] w-full">
            <Link href={`/projects/${project.id}/analytics`}>
              Keep collecting in {currentRoundLabel.toLowerCase()}
            </Link>
          </Button>
        </form>

        <div className="rounded-[16px] bg-[#e7dffa] p-6 space-y-2.5">
          <h2 className="text-[18px] font-semibold text-[#0e1116]">
            Compare when there&rsquo;s enough data
          </h2>
          <p className="text-[14px] text-[#4a515c]">
            Round comparisons appear once both rounds have at least 10
            impressions. Starting a new round never deletes the previous one.
          </p>
        </div>
      </main>
    </div>
  );
}

export default function StartNewRoundPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <StartNewRoundContent params={params} />
    </Suspense>
  );
}
