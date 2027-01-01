"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import {
  formatRoundLabel,
  useProjectStore,
  useStoredProject,
} from "@/lib/project-store";

function ReviewerSignInContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const project = useStoredProject(slug);
  const store = useProjectStore();
  const draft = store.drafts[project.slug];
  const roundLabel = formatRoundLabel(project.currentRoundNumber);

  const summary = [
    { label: "UI", value: `${draft?.ui ?? 4} / 5` },
    { label: "UX", value: `${draft?.ux ?? 5} / 5` },
    { label: "Functionality", value: `${draft?.functionality ?? 4} / 5` },
    { label: "Responsiveness", value: `${draft?.responsiveness ?? 4} / 5` },
    { label: "Overall", value: `${draft?.overall ?? 4} / 5` },
  ];

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader rightLabel="PROJECT REVIEW" />

      <main className="mx-auto max-w-[680px] px-6 py-10 sm:py-14 space-y-6">
        <p className="text-[13px] font-medium leading-[1.45] text-[#4a515c]">
          {project.name} &middot; {roundLabel}
        </p>

        <div className="rounded-[8px] bg-[#e6eaff] p-3">
          <p className="text-[11px] font-semibold leading-[1.45] text-[#0e1116]">
            LAST STEP / SIGN IN TO SUBMIT
          </p>
        </div>

        <h1 className="text-[36px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[44px]">
          Your review is ready.
          <br />
          Sign in to submit.
        </h1>

        <p className="text-[15px] font-normal leading-[1.45] text-[#4a515c] sm:text-[16px]">
          The owner requires Google sign-in for submissions. Exploring the
          project never requires an account.
        </p>

        <div className="rounded-[16px] bg-white p-6 space-y-4">
          <h2 className="text-[20px] font-semibold leading-[1.45] text-[#0e1116]">
            {project.name}
          </h2>
          <p className="text-[13px] font-medium leading-[1.45] text-[#0f7b55]">
            {roundLabel} &middot; All 5 areas rated &middot; Notes saved
          </p>

          <div className="rounded-[10px] bg-[#f5f4f0] p-4 space-y-2.5 text-[14px]">
            {summary.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2"
              >
                <span className="text-[#0e1116]">{item.label}</span>
                <span className="font-semibold text-[#0e1116]">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <p className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
            Your draft returns with you. You&rsquo;ll confirm submission on this
            same project after signing in.
          </p>

          <Link
            href={`/review/${project.slug}/return`}
            className="flex h-[48px] w-full items-center justify-center rounded-[10px] bg-[#d8f36a] px-4 text-[14px] font-semibold text-[#0e1116] transition-colors hover:bg-[#cde95a]"
          >
            Continue with Google
          </Link>

          <Button variant="outline" asChild className="h-[48px] w-full">
            <Link href={`/review/${project.slug}`}>Back to my review</Link>
          </Button>
        </div>

        <p className="text-[13px] font-normal leading-[1.45] text-[#4a515c]">
          Verified means signed in with Google, not a rating-quality check. No
          reviewer dashboard is created.
        </p>
        <p className="text-[13px] font-normal leading-[1.45] text-[#4a515c]">
          Cancelled sign-in? Nothing is submitted. Return here to retry or go
          back to edit your review.
        </p>
        <p className="text-[12px] font-normal leading-[1.45] text-[#4a515c]">
          By continuing, you agree to the Terms and Privacy Policy.
        </p>
      </main>
    </div>
  );
}

export default function ReviewerSignInPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ReviewerSignInContent params={params} />
    </Suspense>
  );
}
