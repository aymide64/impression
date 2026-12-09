import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import { getProjectByIdOrSlug } from "@/lib/mock-data";

async function ReviewUnavailableContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectByIdOrSlug(slug);

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader rightLabel="PROJECT REVIEW" />

      <main className="mx-auto max-w-[680px] px-6 py-10 sm:py-14 space-y-6">
        <p className="text-[13px] font-medium leading-[1.45] text-[#4a515c]">
          {project.name} &middot; Round 02
        </p>

        <div className="rounded-[8px] bg-[#fbe7e2] p-3">
          <p className="text-[11px] font-semibold leading-[1.45] text-[#be3a22]">
            PROJECT TEMPORARILY UNAVAILABLE
          </p>
        </div>

        <h1 className="text-[36px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[44px]">
          This project can&rsquo;t
          <br />
          be reached right now.
        </h1>

        <p className="text-[15px] font-normal leading-[1.45] text-[#4a515c] sm:text-[16px]">
          The project&rsquo;s live link may have changed or gone offline. This
          isn&rsquo;t a sign-in issue.
        </p>

        <div className="rounded-[16px] bg-white p-6 space-y-4">
          <div>
            <h2 className="text-[20px] font-semibold leading-[1.45] text-[#0e1116]">
              {project.name}
            </h2>
            <p className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
              {project.domain} &middot; Round 02
            </p>
          </div>

          <div className="rounded-[8px] bg-[#fbe7e2] p-4 space-y-1.5">
            <p className="text-[15px] font-semibold leading-[1.45] text-[#be3a22]">
              Reviews are temporarily paused
            </p>
            <p className="text-[14px] font-normal leading-[1.45] text-[#0e1116]">
              You won&rsquo;t be asked to rate a project you can&rsquo;t open.
            </p>
          </div>

          <Button variant="accent" asChild className="h-[48px] w-full">
            <Link href={`/review/${project.slug}`}>Try again</Link>
          </Button>

          <p className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
            If it still doesn&rsquo;t load, ask the person who shared this link
            for an updated project address.
          </p>
        </div>

        <div className="rounded-[16px] bg-[#e7dffa] p-6 space-y-3">
          <h2 className="text-[18px] font-semibold leading-[1.45] text-[#0e1116]">
            Your draft stays here
          </h2>
          <p className="text-[14px] font-normal leading-[1.45] text-[#0e1116]">
            Any ratings and notes you entered are kept in this session. When the
            project is reachable, continue this same review.
          </p>
        </div>

        <p className="text-[13px] font-normal leading-[1.45] text-[#4a515c]">
          There&rsquo;s nothing to submit yet. You can leave this page and try
          the review link again later.
        </p>
      </main>
    </div>
  );
}

export default function ReviewUnavailablePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ReviewUnavailableContent params={params} />
    </Suspense>
  );
}
