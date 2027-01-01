"use client";

import { Suspense, use, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImpressionLogo } from "@/components/shared/impression-logo";
import { QUICK_REVIEW_TAGS } from "@/lib/mock-data";
import {
  saveReviewerDraft,
  submitProjectImpression,
  useStoredProject,
} from "@/lib/project-store";
import { cn } from "@/lib/utils";

const PILLARS = [
  { key: "ui", label: "UI", hint: "Visual design & polish", defaultValue: 4 },
  { key: "ux", label: "UX", hint: "Clarity & flow", defaultValue: 5 },
  {
    key: "functionality",
    label: "Functionality",
    hint: "Things work as expected",
    defaultValue: 4,
  },
  {
    key: "responsiveness",
    label: "Responsiveness",
    hint: "Fits your screen",
    defaultValue: 3,
  },
  {
    key: "overall",
    label: "Overall impression",
    hint: "Your overall rating",
    defaultValue: 4,
  },
] as const;

const SCALE = [1, 2, 3, 4, 5] as const;

function ReviewProjectContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const project = useStoredProject(slug);

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(true);
  const [mobileNotesOpen, setMobileNotesOpen] = useState(false);
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const dragStartYRef = useRef<number | null>(null);

  const [scores, setScores] = useState<Record<string, number>>({
    ui: 4,
    ux: 5,
    functionality: 4,
    responsiveness: 3,
    overall: 4,
  });
  const [mobileScores, setMobileScores] = useState<Record<string, number>>({
    ui: 4,
    ux: 5,
    functionality: 0,
    responsiveness: 3,
    overall: 0,
  });
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "Clean UI",
    "Easy to navigate",
  ]);
  const [stoodOut, setStoodOut] = useState("");
  const [toImprove, setToImprove] = useState("");

  const mobileRatedCount = Object.values(mobileScores).filter((v) => v > 0).length;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleDragStart = (clientY: number) => {
    dragStartYRef.current = clientY;
    setIsDraggingSheet(true);
  };

  const handleDragMove = (clientY: number) => {
    if (dragStartYRef.current === null) return;
    const delta = clientY - dragStartYRef.current;
    if (delta > 0) {
      setSheetDragY(delta);
    }
  };

  const handleDragEnd = () => {
    if (sheetDragY > 70) {
      setMobileSheetOpen(false);
    }
    dragStartYRef.current = null;
    setIsDraggingSheet(false);
    setSheetDragY(0);
  };

  const handleSubmit = (
    e: React.FormEvent,
    deviceSource: "Desktop" | "Mobile" = "Desktop"
  ) => {
    e.preventDefault();
    const activeScores = deviceSource === "Mobile" ? mobileScores : scores;
    if (project.requireGoogleToSubmit) {
      saveReviewerDraft(project.slug, {
        ui: activeScores.ui,
        ux: activeScores.ux,
        functionality: activeScores.functionality,
        responsiveness: activeScores.responsiveness,
        overall: activeScores.overall,
        tags: selectedTags,
        stoodOut,
        toImprove,
        device: deviceSource,
        role: "General User",
      });
      router.push(`/review/${project.slug}/sign-in`);
    } else {
      const result = submitProjectImpression(project.id, {
        ui: activeScores.ui,
        ux: activeScores.ux,
        functionality: activeScores.functionality,
        responsiveness: activeScores.responsiveness,
        overall: activeScores.overall,
        tags: selectedTags,
        stoodOut,
        toImprove,
        verified: false,
        device: deviceSource,
        role: "General User",
      });
      router.push(
        `/review/${project.slug}/submitted?score=${result.overall}&round=${result.roundNumber}`
      );
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0e1116] flex flex-col">
      <header className="hidden lg:flex h-[64px] w-full items-center justify-between bg-[#0e1116] px-[27px] text-white">
        <div className="flex items-center gap-[38px]">
          <ImpressionLogo href="/" compact light />
          <div className="flex w-[259px] items-center justify-between">
            <span className="text-[9px] font-semibold tracking-[0.06em] text-white/75">
              REVIEWING
            </span>
            <span className="text-[13px] font-medium text-white">
              {project.name}
            </span>
          </div>
        </div>

        <Link
          href={`/review/${project.slug}/bridge`}
          className="inline-flex items-center gap-[52px] text-[12px] font-medium text-white hover:opacity-80"
        >
          <span>Open in new tab</span>
          <ExternalLink className="size-4" />
        </Link>
      </header>

      <div className="relative flex-1 overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-6 py-7 lg:px-16 lg:py-8 lg:pr-[460px]">
          <div className="lg:hidden rounded-[18px] bg-[#dff3ea] p-6">
            <p className="text-[25px] font-bold leading-[1.35] text-[#067b58]">
              lumen
            </p>
            <h1 className="mt-2 text-[28px] font-semibold leading-[1.2] text-[#0e1116]">
              Banking that keeps up
              <br />
              with how you work.
            </h1>
            <p className="mt-3 text-[14px] font-normal leading-[1.4] text-[#4a515c]">
              Invoices, taxes and everyday spending in one calm place.
            </p>
          </div>

          <div className="hidden lg:block">
            <div className="lg:grid lg:grid-cols-[396px_1fr] items-center">
              <p className="text-[28px] font-bold leading-[1.35] text-[#067b58]">
                lumen
              </p>
              <nav className="flex items-center gap-8 text-[13px] font-medium text-[#0e1116]">
                <span>Product</span>
                <span>Pricing</span>
                <span>Security</span>
                <span>Help</span>
              </nav>
            </div>

            <div className="mt-10 grid grid-cols-[1fr_278px] items-start gap-10">
              <div>
                <span className="inline-flex h-[26px] items-center rounded-[13px] bg-[#dff3ea] px-3 text-[10px] font-medium text-[#067b58]">
                  Now with freelancer accounts
                </span>

                <h1 className="mt-4 text-[56px] font-semibold leading-[1.12] text-[#0e1116]">
                  Banking that keeps
                  <br />
                  up with how
                  <br />
                  you work.
                </h1>

                <p className="mt-6 text-[17px] font-normal leading-[1.35] text-[#4a515c]">
                  Invoices, taxes and everyday spending in one calm place.
                  <br />
                  No branches, no spreadsheets.
                </p>

                <div className="mt-8 flex items-center gap-4">
                  <Button variant="accent" className="h-[46px] w-[180px]">
                    Open an account
                  </Button>
                  <Button variant="outline" className="h-[46px] w-[170px]">
                    See how it works
                  </Button>
                </div>
              </div>

              <div className="lg:min-h-[340px] rounded-[24px] bg-[#dff3ea] p-6">
                <p className="text-[13px] font-normal text-[#067b58]">
                  Your balance
                </p>
                <p className="mt-1.5 text-[31px] font-semibold text-[#0e1116]">
                  $12,480.20
                </p>
                <div className="mt-[31px] divide-y divide-[#e4e2db] border-t border-[#e4e2db] text-[12px] font-medium text-[#0e1116]">
                  <div className="grid grid-cols-[141px_1fr] items-center py-[19px]">
                    <span>Invoice paid</span>
                    <span>+$2,400</span>
                  </div>
                  <div className="grid grid-cols-[141px_1fr] items-center py-[19px]">
                    <span>Tax set aside</span>
                    <span>&minus;$860</span>
                  </div>
                  <div className="grid grid-cols-[141px_1fr] items-center pt-[19px]">
                    <span>Figma</span>
                    <span>&minus;$15</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-5">
              {[
                {
                  num: "01",
                  title: "Get paid faster",
                  body: "Send an invoice. Get back to the work.",
                },
                {
                  num: "02",
                  title: "Taxes on autopilot",
                  body: "A little less admin. A lot more calm.",
                },
                {
                  num: "03",
                  title: "Spend with intent",
                  body: "Keep a clear view of what comes next.",
                },
              ].map((card) => (
                <div key={card.num} className="rounded-[16px] bg-[#f5f4f0] p-5">
                  <p className="text-[11px] font-medium text-[#4a515c]">
                    {card.num}
                  </p>
                  <h2 className="mt-1.5 text-[20px] font-semibold text-[#0e1116]">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-[12px] font-normal text-[#4a515c]">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {drawerOpen ? (
          <aside className="hidden lg:block fixed right-6 top-[88px] bottom-6 w-[408px] overflow-y-auto rounded-[20px] bg-[#f5f4f0] p-6 z-30">
            <form onSubmit={handleSubmit} className="flex h-full flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[26px] font-semibold leading-[1.25] text-[#0e1116]">
                      Rate this project.
                    </h2>
                    <p className="mt-1 text-[11px] font-normal text-[#4a515c]">
                      5 ratings &middot; Optional notes
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Collapse rating drawer"
                    className="rounded-md p-1 text-[#0e1116] hover:bg-[#e4e2db] cursor-pointer"
                  >
                    <X className="size-5" />
                  </button>
                </div>

                <div className="mt-4 rounded-[10px] bg-[#e7dffa] px-3 py-2.5 text-[#0e1116]">
                  <p className="text-[9px] font-semibold leading-[1.35]">
                    THE CREATOR ASKS
                  </p>
                  <p className="mt-1 text-[12px] font-normal leading-[1.35]">
                    {project.focusNote}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-[13px] font-medium text-[#0e1116]">
                  <span>Ratings</span>
                  <span>1 (Good) - 5 (Best)</span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {PILLARS.map((pillar) => {
                    const current = scores[pillar.key];
                    return (
                      <div key={pillar.key}>
                        <p className="text-[12px] font-medium leading-[1.35] text-[#0e1116]">
                          {pillar.label}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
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
                                  "h-[29px] w-[52px] rounded-[8px] text-[13px] leading-[1.35] transition-colors cursor-pointer",
                                  active
                                    ? "bg-[#d8f36a] font-semibold text-[#0e1116]"
                                    : "border border-[#e4e2db] bg-white font-normal text-[#0e1116] hover:bg-[#efede7]"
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

                <p className="mt-4 text-[11px] font-medium text-[#4a515c]">
                  Quick tags &middot; optional
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_REVIEW_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={cn(
                          "h-[28px] rounded-[14px] px-3.5 text-[11px] font-medium leading-[1.35] text-[#0e1116] transition-colors cursor-pointer",
                          active ? "bg-[#e7dffa]" : "bg-white hover:bg-[#efede7]"
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 space-y-2">
                  <input
                    type="text"
                    value={stoodOut}
                    onChange={(e) => setStoodOut(e.target.value)}
                    placeholder="What stood out most? · optional"
                    className="h-[36px] w-full rounded-[8px] bg-white px-3 text-[11px] text-[#0e1116] placeholder:text-[#4a515c] focus:outline-none focus:ring-2 focus:ring-[#0e1116]/25"
                  />
                  <input
                    type="text"
                    value={toImprove}
                    onChange={(e) => setToImprove(e.target.value)}
                    placeholder="One thing to improve · optional"
                    className="h-[36px] w-full rounded-[8px] bg-white px-3 text-[11px] text-[#0e1116] placeholder:text-[#4a515c] focus:outline-none focus:ring-2 focus:ring-[#0e1116]/25"
                  />
                </div>
              </div>

              <Button type="submit" variant="accent" className="h-[46px] w-full">
                Submit impression
              </Button>
            </form>
          </aside>
        ) : (
          <div className="hidden lg:flex fixed bottom-[45px] right-[37px] z-30 flex-col items-end">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="group relative mb-1.5 mr-[4px] flex h-[118px] w-[222px] cursor-pointer items-start justify-center pt-[35px] focus:outline-none"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 222 118"
                fill="none"
                className="pointer-events-none absolute inset-0 size-full transition-transform group-hover:-translate-y-0.5"
              >
                <rect width="222" height="98" rx="22" fill="#f5f4f0" />
                <circle cx="164" cy="96" r="18" fill="#f5f4f0" />
              </svg>
              <span className="relative z-10 text-[18px] font-semibold leading-[1.35] text-[#0e1116] whitespace-nowrap">
                Drop A Review!
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open review drawer"
              className="flex size-[80px] items-center justify-center rounded-full border border-[#e4e2db] bg-[#d8f36a] transition-transform hover:scale-105 cursor-pointer"
            >
              <span className="relative block h-[24px] w-[35px]" aria-hidden="true">
                <span className="absolute left-0 top-0 h-[6.3px] w-[27.7px] rounded-[2.5px] bg-[#0e1116]" />
                <span className="absolute left-[3.8px] top-[8.8px] h-[6.3px] w-[27.7px] rounded-[2.5px] bg-[#0e1116]" />
                <span className="absolute left-[7.6px] top-[17.6px] h-[6.3px] w-[27.7px] rounded-[2.5px] bg-[#0e1116]" />
              </span>
            </button>
          </div>
        )}

        {mobileSheetOpen ? (
          <div
            onClick={() => setMobileSheetOpen(false)}
            className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end bg-[#0e1116]/35"
          >
            <form
              onSubmit={(e) => {
                if (mobileRatedCount < 5) {
                  e.preventDefault();
                  return;
                }
                handleSubmit(e, "Mobile");
              }}
              onClick={(e) => e.stopPropagation()}
              style={{
                transform:
                  sheetDragY > 0 ? `translateY(${sheetDragY}px)` : undefined,
                transition: !isDraggingSheet
                  ? "transform 0.2s ease-out"
                  : undefined,
              }}
              className="max-h-[86vh] overflow-y-auto rounded-t-[24px] bg-[#f5f4f0] px-6 pb-8 pt-2.5"
            >
              <div
                onTouchStart={(e) => handleDragStart(e.touches[0].clientY)}
                onTouchMove={(e) => handleDragMove(e.touches[0].clientY)}
                onTouchEnd={handleDragEnd}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  handleDragStart(e.clientY);
                }}
                onPointerMove={(e) => handleDragMove(e.clientY)}
                onPointerUp={handleDragEnd}
                onPointerCancel={handleDragEnd}
                className="cursor-grab touch-none pb-2 pt-1 active:cursor-grabbing"
              >
                <div className="mx-auto h-1 w-12 rounded-full bg-[#e4e2db]" />

                <h2 className="mt-4 text-[23px] font-semibold leading-[1.35] text-[#0e1116]">
                  Leave an impression
                </h2>
              </div>

              <div className="mt-1 flex items-center justify-between text-[11px] text-[#4a515c]">
                <span className="font-medium">{mobileRatedCount} of 5 rated</span>
                <span>5 ratings &middot; Optional notes</span>
              </div>

              <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                {PILLARS.map((pillar, idx) => (
                  <div
                    key={pillar.key}
                    className={cn(
                      "h-1 rounded-[2px]",
                      idx < mobileRatedCount ? "bg-[#0e1116]" : "bg-[#e4e2db]"
                    )}
                  />
                ))}
              </div>

              <div className="mt-4 space-y-3.5">
                {PILLARS.map((pillar) => {
                  const current = mobileScores[pillar.key];
                  return (
                    <div key={pillar.key}>
                      <div className="grid grid-cols-[128px_1fr] items-center">
                        <span className="text-[13px] font-medium text-[#0e1116]">
                          {pillar.label}
                        </span>
                        <span className="text-[10px] font-normal text-[#4a515c]">
                          {pillar.hint}
                        </span>
                      </div>
                      <div className="mt-1.5 grid grid-cols-5 gap-2">
                        {SCALE.map((value) => {
                          const active = current === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() =>
                                setMobileScores((prev) => ({
                                  ...prev,
                                  [pillar.key]: value,
                                }))
                              }
                              className={cn(
                                "h-[38px] rounded-[8px] text-[13px] transition-colors cursor-pointer",
                                active
                                  ? "bg-[#d8f36a] font-semibold text-[#0e1116]"
                                  : "border border-[#e4e2db] bg-white font-normal text-[#0e1116]"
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

              <button
                type="button"
                onClick={() => setMobileNotesOpen((prev) => !prev)}
                className="mt-5 flex h-[40px] w-full items-center justify-between rounded-[10px] bg-white px-4 text-[12px] font-medium text-[#0e1116]"
              >
                <span>Add tags, notes &amp; your role</span>
                <ChevronRight
                  className={cn(
                    "size-4 transition-transform",
                    mobileNotesOpen && "rotate-90"
                  )}
                />
              </button>

              {mobileNotesOpen && (
                <div className="mt-3 space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    {QUICK_REVIEW_TAGS.map((tag) => {
                      const active = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={cn(
                            "h-[28px] rounded-[14px] px-3 text-[11px] font-medium text-[#0e1116]",
                            active ? "bg-[#e7dffa]" : "bg-white"
                          )}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={stoodOut}
                    onChange={(e) => setStoodOut(e.target.value)}
                    placeholder="What stood out most? · optional"
                    className="h-[38px] w-full rounded-[8px] bg-white px-3 text-[12px] text-[#0e1116]"
                  />
                  <input
                    type="text"
                    value={toImprove}
                    onChange={(e) => setToImprove(e.target.value)}
                    placeholder="One thing to improve · optional"
                    className="h-[38px] w-full rounded-[8px] bg-white px-3 text-[12px] text-[#0e1116]"
                  />
                </div>
              )}

              {mobileRatedCount < 5 ? (
                <button
                  type="button"
                  disabled
                  className="mt-5 flex h-[46px] w-full items-center justify-center rounded-[10px] bg-[#e4e2db] px-4 text-[13px] font-medium text-[#4a515c]"
                >
                  Rate all 5 to submit
                </button>
              ) : (
                <Button type="submit" variant="accent" className="mt-5 h-[46px] w-full">
                  Submit impression
                </Button>
              )}
              <p className="mt-3 text-left text-[11px] font-normal text-[#4a515c]">
                Review again to update this round&rsquo;s entry.
              </p>
            </form>
          </div>
        ) : (
          <div className="lg:hidden fixed bottom-6 right-5 z-30 flex flex-col items-end">
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="group relative mb-1 mr-1 flex h-[86px] w-[166px] cursor-pointer items-start justify-center pt-[22px] focus:outline-none"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 166 86"
                fill="none"
                className="pointer-events-none absolute inset-0 size-full"
              >
                <rect width="166" height="66" rx="18" fill="#f5f4f0" />
                <circle cx="122" cy="66" r="12" fill="#f5f4f0" />
                <circle cx="122" cy="80" r="5" fill="#f5f4f0" />
              </svg>
              <span className="relative z-10 text-[14px] font-semibold leading-[1.35] text-[#0e1116] whitespace-nowrap">
                Drop A Review!
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              aria-label="Open review sheet"
              className="flex size-[64px] items-center justify-center rounded-full border border-[#e4e2db] bg-[#d8f36a] shadow-md cursor-pointer"
            >
              <span className="relative block h-[20px] w-[29px]" aria-hidden="true">
                <span className="absolute left-0 top-0 h-[5px] w-[23px] rounded-[2px] bg-[#0e1116]" />
                <span className="absolute left-[3px] top-[7.5px] h-[5px] w-[23px] rounded-[2px] bg-[#0e1116]" />
                <span className="absolute left-[6px] top-[15px] h-[5px] w-[23px] rounded-[2px] bg-[#0e1116]" />
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReviewProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReviewProjectContent params={params} />
    </Suspense>
  );
}
