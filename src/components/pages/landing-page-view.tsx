"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImpressionLogo } from "@/components/shared/impression-logo";
import { cn } from "@/lib/utils";

function UpRightArrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className={cn("inline-block shrink-0", className)}
    >
      <path
        d="M3.5 1.8H10.2V8.5"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M1.8 10.2L9.8 2.2"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="butt"
      />
    </svg>
  );
}

const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "The signal", href: "#the-signal" },
  { label: "Questions", href: "#questions" },
];

const PROCESS_STEPS = [
  {
    number: "1",
    title: "Drop your link",
    description: "Add a live website, app, prototype or portfolio URL.",
  },
  {
    number: "2",
    title: "Pass it around",
    description:
      "Share one review link. Require sign-in only at submission, if you choose.",
  },
  {
    number: "3",
    title: "Compare the numbers",
    description:
      "See five ratings and their sample sizes. Track changes across rounds.",
    highlight: true,
  },
];

interface RatingCategory {
  id: string;
  label: string;
  subtitle: string;
  defaultValue: number;
}

const RATING_CATEGORIES: RatingCategory[] = [
  {
    id: "ui",
    label: "UI",
    subtitle: "Visual design & polish",
    defaultValue: 4,
  },
  {
    id: "ux",
    label: "UX",
    subtitle: "Clarity & flow",
    defaultValue: 5,
  },
  {
    id: "functionality",
    label: "Functionality",
    subtitle: "Things work as expected",
    defaultValue: 4,
  },
  {
    id: "responsiveness",
    label: "Responsiveness",
    subtitle: "Fits your screen",
    defaultValue: 3,
  },
  {
    id: "overall",
    label: "Overall impression",
    subtitle: "Your overall rating",
    defaultValue: 4,
  },
];

const SCALE = [1, 2, 3, 4, 5] as const;

const SIGNAL_TIERS = [
  {
    range: "1–9",
    title: "Early",
    description: "A first look, not a conclusion.",
    activeBars: 1,
    accentRange: false,
  },
  {
    range: "10–29",
    title: "Moderate",
    description: "Quotes and summaries unlock.",
    activeBars: 2,
    accentRange: false,
  },
  {
    range: "30+",
    title: "Strong",
    description: "Enough reviews to stand behind.",
    activeBars: 3,
    accentRange: true,
  },
];

const FAQ_ITEMS = [
  {
    question: "What can I share?",
    answer: "Any live website, web app, portfolio or prototype link.",
  },
  {
    question: "Does everyone need an account?",
    answer:
      "Owners sign in. Reviewers sign in only at submission when required; signed-in reviews are verified.",
  },
  {
    question: "What if my project can’t be embedded?",
    answer:
      "A bridge page opens it in a new tab, then brings viewers back to rate.",
  },
  {
    question: "Who can see my results?",
    answer: "You choose. Set sign-in and public visibility per project.",
  },
];

const DRAWER_TAGS = [
  { label: "Clean UI", active: true, widthClass: "w-[45.63px] pl-[9.13px]" },
  { label: "Easy to navigate", active: true, widthClass: "w-[76.65px] pl-[12.17px]" },
  { label: "Fast & smooth", active: false, widthClass: "w-[70.57px] pl-[12.17px]" },
  { label: "Mobile issues", active: false, widthClass: "w-[65.09px] pl-[10.95px]" },
  { label: "Confusing layout", active: false, widthClass: "w-[79.08px] pl-[12.78px]" },
  { label: "Broken feature", active: false, widthClass: "w-[65.09px] pl-[9.12px]" },
];

export default function LandingPageView() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [scores, setScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      RATING_CATEGORIES.map((category) => [category.id, category.defaultValue])
    )
  );

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;
    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setPreviewScale(Math.min(1, width / 876));
      }
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function handleCopyLink() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText("https://impression.app/p/lumen-banking")
        .catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f4f0] text-[#0e1116]">
      <header className="relative z-40 w-full bg-[#f5f4f0]">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
          <div className="flex h-[84px] items-center justify-between md:h-[88px] md:border-b md:border-[#e4e2db]">
            <ImpressionLogo compact className="md:hidden" />
            <ImpressionLogo className="hidden md:inline-flex" />

            <div className="flex items-center gap-3 md:hidden">
              <Button variant="outline" asChild className="h-[44px] w-[82px]">
                <Link href="/auth">Sign in</Link>
              </Button>
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex size-[44px] items-center justify-center rounded-[9px] border border-[#e4e2db] bg-white text-[#0e1116] transition-colors hover:bg-[#efede7]"
              >
                {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>

            <div className="hidden items-center gap-8 lg:gap-10 md:flex">
              <nav
                aria-label="Primary"
                className="flex items-center gap-8 lg:gap-10"
              >
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-[14px] font-medium leading-[1.25] text-[#0e1116] transition-opacity hover:opacity-70"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="flex items-center gap-4">
                <Button variant="outline" asChild className="w-[100px]">
                  <Link href="/auth">Sign in</Link>
                </Button>
                <Button variant="accent" asChild className="w-[128px]">
                  <Link href="/auth">Start a project</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {menuOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMenuOpen(false)}
              className="fixed inset-x-0 bottom-0 top-[84px] z-30 bg-[#0e1116]/40 md:hidden"
            />
            <div className="absolute inset-x-0 top-[84px] z-40 border-b border-[#e4e2db] bg-[#f5f4f0] px-6 pb-6 pt-2 md:hidden">
              <nav aria-label="Mobile menu" className="flex flex-col">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex h-[52px] items-center justify-between border-b border-[#e4e2db] text-[22px] font-medium leading-[1.25] text-[#0e1116]"
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="text-[18px]">
                      &rarr;
                    </span>
                  </Link>
                ))}
              </nav>

              <div className="mt-6 flex flex-col gap-3">
                <Button variant="accent" asChild className="h-[48px] w-full">
                  <Link href="/auth" onClick={() => setMenuOpen(false)}>
                    Start a project
                  </Link>
                </Button>
                <p className="text-[12px] leading-[1.4] text-[#4a515c]">
                  Owners sign in with Google. Reviewers only when required.
                </p>
              </div>
            </div>
          </>
        )}
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#f5f4f0]">
          <div className="relative mx-auto max-w-[1440px] px-6 pb-7 pt-5 sm:px-10 md:min-h-[800px] md:py-0 lg:px-16">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute left-[618px] top-[60px] h-[649.14px] w-[914.5px] overflow-hidden"
            >
              <Image
                src="/images/landing-proposal/12b5b88e33c04932.png"
                alt=""
                width={915}
                height={1225}
                priority
                unoptimized
                className="absolute left-0 top-[-45.83%] h-[188.68%] w-full max-w-none"
              />
            </div>

            <div className="relative z-10 flex flex-col md:min-h-[800px] md:max-w-[590px] md:pt-[150px]">
              <p className="text-[11px] font-semibold leading-[1.45] text-[#4a515c] md:text-[12px] md:leading-[1.25] md:text-[#0e1116]">
                PROJECT FEEDBACK, IN NUMBERS
              </p>

              <h1 className="mt-5 text-[44px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#0e1116] sm:text-[64px] md:mt-[17px] md:text-[94px] md:leading-[0.98] md:tracking-[-0.04em]">
                Numbers, not
                <br />
                scattered
                <br />
                comments.
              </h1>

              <p className="mt-5 max-w-[540px] text-[16px] font-normal leading-[1.45] text-[#4a515c] md:mt-[24px] md:text-[20px]">
                Collect ratings in five areas. See the counts behind each
                score. Compare results as your project improves.
              </p>

              <div className="mt-5 flex flex-col gap-5 md:mt-[68px] md:flex-row md:items-center md:gap-3">
                <Button
                  variant="accent"
                  asChild
                  className="h-[48px] w-full rounded-[10px] md:h-[52px] md:w-[184px]"
                >
                  <Link href="/auth">Start a project</Link>
                </Button>
                <Button
                  variant="outline"
                  asChild
                  className="h-[48px] w-full rounded-[10px] md:h-[52px] md:w-[196px]"
                >
                  <Link href="/proof/lumen-banking">See example results</Link>
                </Button>
              </div>

              <p className="mt-5 text-[12px] font-normal leading-[1.4] text-[#4a515c] md:mt-4 md:text-[13px]">
                One project link. A short, simple review.
              </p>

              <div className="relative mt-5 h-[200px] w-full overflow-hidden rounded-[16px] lg:hidden">
                <Image
                  src="/images/mobile-hero-crystals.png"
                  alt="Three stacked translucent lime glass crystal bars"
                  fill
                  priority
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="bg-[#f5f4f0]">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
            <div className="border-t border-[#e4e2db] py-14 lg:pb-[84px] lg:pt-[72px]">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-[36px]">
                <div>
                  <p className="text-[11px] font-semibold leading-[1.25] text-[#0e1116]">
                    01 / THE PROCESS
                  </p>
                  <h2 className="mt-4 text-[30px] font-semibold leading-[1.06] text-[#0e1116] sm:text-[39px] md:leading-[1.05]">
                    One review link.
                    <br />
                    Clear project ratings.
                  </h2>

                  <div className="relative mt-8 space-y-6 lg:mt-[66px] lg:space-y-[52px]">
                    <div
                      aria-hidden="true"
                      className="hidden lg:block absolute bottom-[40px] left-[13px] top-[14px] w-px bg-[#e4e2db]"
                    />
                    {PROCESS_STEPS.map((step) => (
                      <div
                        key={step.number}
                        className="relative flex items-start gap-4 lg:gap-[21px]"
                      >
                        <span
                          className={cn(
                            "relative z-10 flex size-[28px] shrink-0 items-center justify-center rounded-full text-[12px] font-semibold lg:size-[27px]",
                            step.highlight
                              ? "bg-[#d8f36a] text-[#0e1116]"
                              : "bg-[#0e1116] text-white"
                          )}
                        >
                          {step.number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[18px] font-semibold leading-[1.25] text-[#0e1116] md:text-[21px]">
                            {step.title}
                          </h3>
                          <p className="mt-1.5 max-w-[300px] text-[14px] font-normal leading-[1.5] text-[#4a515c] md:mt-[11px] md:text-[15px]">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="min-w-0 space-y-3">
                  <div className="flex h-[60px] items-center justify-between gap-3 rounded-[12px] bg-white px-4 lg:px-5">
                    <div className="flex min-w-0 items-center gap-6">
                      <span className="hidden shrink-0 text-[10px] font-semibold tracking-[0.02em] text-[#4a515c] sm:inline">
                        YOUR REVIEW LINK
                      </span>
                      <span className="truncate text-[14px] font-medium text-[#0e1116] md:text-[15px]">
                        impression.app/p/lumen-banking
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="h-[44px] shrink-0 rounded-[10px] bg-[#d8f36a] px-4 text-[13px] font-semibold text-[#0e1116] transition-colors hover:bg-[#cde95a] md:h-[40px] md:w-[106px] md:text-[14px]"
                    >
                      {copiedLink ? "Copied" : "Copy link"}
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-[12px] bg-white md:hidden">
                    <div className="flex h-[52px] items-center justify-between bg-[#0e1116] px-4">
                      <ImpressionLogo compact light />
                      <span className="text-[10px] font-semibold tracking-[0.04em] text-white">
                        REVIEWING
                      </span>
                    </div>

                    <div className="relative h-[508px] overflow-hidden bg-white px-5 pt-5">
                      <p className="text-[28px] font-bold leading-[1.2] text-[#067b58]">
                        lumen
                      </p>
                      <h3 className="mt-3 text-[28px] font-semibold leading-[1.18] text-[#0e1116]">
                        Banking that keeps up with how you work.
                      </h3>
                      <div className="mt-4 inline-flex h-[44px] items-center justify-center rounded-[10px] bg-[#d8f36a] px-5 text-[14px] font-semibold text-[#0e1116]">
                        Open an account
                      </div>

                      <div className="mt-5 rounded-t-[18px] bg-[#dff3ea] p-6">
                        <p className="text-[13px] text-[#067b58]">
                          Your balance
                        </p>
                        <p className="mt-2 text-[34px] font-semibold leading-[1.15] text-[#0e1116]">
                          $12,480.20
                        </p>
                        <div className="mt-5 space-y-3 border-t border-[#e4e2db] pt-3 text-[13px] font-medium text-[#0e1116]">
                          <div className="flex justify-between">
                            <span>Invoice paid</span>
                            <span>+$2,400</span>
                          </div>
                          <div className="flex justify-between border-t border-[#e4e2db] pt-3">
                            <span>Tax set aside</span>
                            <span>−$860</span>
                          </div>
                        </div>
                      </div>

                      <div className="absolute inset-x-4 bottom-4 rounded-[14px] bg-[#0e1116] p-3.5 text-white shadow-lg">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 text-[14px] font-semibold">
                            <MessageSquare className="size-4 text-[#d8f36a]" />
                            <span>Leave impression</span>
                          </div>
                          <span className="rounded-full bg-[#242830] px-2.5 py-1 text-[11px] font-medium text-[#efede7]">
                            45 sec
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="hidden md:block">
                    <div
                      ref={previewContainerRef}
                      className="relative w-full overflow-hidden rounded-[12px] bg-white pt-[62.5%]"
                    >
                      <div
                        className="absolute left-0 top-0 h-[547.5px] w-[876px] origin-top-left"
                        style={{
                          transform: `scale(${previewScale})`,
                        }}
                      >
                        <div className="relative size-full overflow-hidden rounded-[12px] bg-white">
                          <div className="relative flex h-[38.93px] w-full items-center justify-between bg-[#0e1116] px-[16.42px]">
                            <div className="flex items-center gap-[23px]">
                              <div className="relative flex h-[19.47px] items-center gap-[6px]">
                                <span className="relative block h-[11.56px] w-[17.03px]">
                                  <span className="absolute left-0 top-0 h-[3.04px] w-[13.38px] rounded-[1.22px] bg-[#efede7]" />
                                  <span className="absolute left-[1.83px] top-[4.26px] h-[3.04px] w-[13.38px] rounded-[1.22px] bg-[#efede7]" />
                                  <span className="absolute left-[3.65px] top-[8.52px] h-[3.04px] w-[13.38px] rounded-[1.22px] bg-[#efede7]" />
                                </span>
                                <span className="text-[15.82px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#efede7]">
                                  impression
                                </span>
                              </div>
                              <div className="flex items-center gap-[14px] text-white">
                                <span className="text-[5.48px] font-semibold tracking-[0.04em]">
                                  REVIEWING
                                </span>
                                <span className="text-[7.91px] font-medium">
                                  Lumen Banking Redesign
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-[6px] text-white">
                              <span className="text-[7.3px] font-medium">
                                Open in new tab
                              </span>
                              <Image
                                alt=""
                                src="/images/landing-proposal/5839168329c450a7.svg"
                                width={11}
                                height={11}
                                unoptimized
                                className="block size-[10.95px] shrink-0"
                              />
                            </div>
                          </div>

                          <p className="absolute left-[38.93px] top-[55.36px] text-[17.03px] font-bold leading-[1.35] text-[#067b58]">
                            lumen
                          </p>
                          <p className="absolute left-[279.83px] top-[61.44px] whitespace-pre text-[7.91px] font-medium leading-[1.35] text-[#0e1116]">
                            {`Product     Pricing     Security     Help`}
                          </p>

                          <div className="absolute left-[38.93px] top-[107.07px] flex h-[15.82px] w-[107.68px] items-center rounded-[7.91px] bg-[#dff3ea] px-[7.3px]">
                            <span className="text-[6.08px] font-medium text-[#067b58]">
                              Now with freelancer accounts
                            </span>
                          </div>

                          <div className="absolute left-[38.93px] top-[138.09px] w-[401.5px] text-[38.93px] font-semibold leading-[1.35] text-[#0e1116]">
                            <p>Banking that keeps</p>
                            <p>up with how</p>
                            <p>you work.</p>
                          </div>

                          <div className="absolute left-[41.37px] top-[299.91px] w-[371.08px] text-[10.34px] leading-[1.35] text-[#4a515c]">
                            <p>
                              Invoices, taxes and everyday spending in one calm
                              place.
                            </p>
                            <p>No branches, no spreadsheets.</p>
                          </div>

                          <div className="absolute left-[41.37px] top-[346.75px] flex h-[27.98px] w-[109.5px] items-center justify-center rounded-[6.08px] bg-[#d8f36a] text-[8.52px] font-semibold text-[#0e1116]">
                            Open an account
                          </div>
                          <div className="absolute left-[160.6px] top-[346.75px] flex h-[27.98px] w-[103.42px] items-center justify-center rounded-[6.08px] border-[0.61px] border-[#e4e2db] bg-white text-[8.52px] font-semibold text-[#0e1116]">
                            See how it works
                          </div>

                          <div className="absolute left-[420.97px] top-[109.5px] h-[206.83px] w-[169.12px] overflow-hidden rounded-[14.6px] bg-[#dff3ea]">
                            <p className="absolute left-[15.82px] top-[15.82px] text-[7.91px] text-[#067b58]">
                              Your balance
                            </p>
                            <p className="absolute left-[15.82px] top-[33.46px] text-[18.86px] font-semibold text-[#0e1116]">
                              $12,480.20
                            </p>
                            <div className="absolute left-[14.6px] top-[77.87px] h-[0.61px] w-[139.92px] bg-[#e4e2db]" />
                            <p className="absolute left-[14.6px] top-[90.03px] text-[7.3px] font-medium text-[#0e1116]">
                              Invoice paid
                            </p>
                            <p className="absolute left-[100.37px] top-[90.03px] text-[7.3px] font-medium text-[#0e1116]">
                              +$2,400
                            </p>
                            <div className="absolute left-[14.6px] top-[115.58px] h-[0.61px] w-[139.92px] bg-[#e4e2db]" />
                            <p className="absolute left-[14.6px] top-[127.75px] text-[7.3px] font-medium text-[#0e1116]">
                              Tax set aside
                            </p>
                            <p className="absolute left-[100.37px] top-[127.75px] text-[7.3px] font-medium text-[#0e1116]">
                              −$860
                            </p>
                            <div className="absolute left-[14.6px] top-[153.3px] h-[0.61px] w-[139.92px] bg-[#e4e2db]" />
                            <p className="absolute left-[14.6px] top-[165.47px] text-[7.3px] font-medium text-[#0e1116]">
                              Figma
                            </p>
                            <p className="absolute left-[100.37px] top-[165.47px] text-[7.3px] font-medium text-[#0e1116]">
                              −$15
                            </p>
                          </div>

                          {[
                            {
                              num: "01",
                              title: "Get paid faster",
                              desc: "Send an invoice. Get back to the work.",
                              left: "left-[38.93px]",
                            },
                            {
                              num: "02",
                              title: "Taxes on autopilot",
                              desc: "A little less admin. A lot more calm.",
                              left: "left-[223.26px]",
                            },
                            {
                              num: "03",
                              title: "Spend with intent",
                              desc: "Keep a clear view of what comes next.",
                              left: "left-[407.58px]",
                            },
                          ].map((card) => (
                            <div
                              key={card.num}
                              className={cn(
                                "absolute top-[425.23px] h-[79.08px] w-[172.16px] overflow-hidden rounded-[9.73px] bg-[#f5f4f0]",
                                card.left
                              )}
                            >
                              <p className="absolute left-[12.17px] top-[11.56px] text-[6.69px] font-medium text-[#4a515c]">
                                {card.num}
                              </p>
                              <p className="absolute left-[12.17px] top-[27.37px] text-[12.17px] font-semibold text-[#0e1116]">
                                {card.title}
                              </p>
                              <p className="absolute left-[12.17px] top-[48.67px] w-[147.8px] text-[7.3px] text-[#4a515c]">
                                {card.desc}
                              </p>
                            </div>
                          ))}

                          <div className="absolute left-[613.2px] top-[53.53px] h-[491.53px] w-[248.2px] overflow-hidden rounded-[12.17px] border-[0.61px] border-[#e4e2db] bg-[#f5f4f0]">
                            <p className="absolute left-[13.99px] top-[13.99px] text-[15.82px] font-semibold leading-[1.35] text-[#0e1116]">
                              Rate this project.
                            </p>
                            <Image
                              alt=""
                              src="/images/landing-proposal/48927c7668b50c1e.svg"
                              width={12}
                              height={12}
                              unoptimized
                              className="absolute left-[218.39px] top-[13.99px] block size-[12.17px]"
                            />
                            <p className="absolute left-[14.6px] top-[45.62px] text-[6.69px] text-[#4a515c]">
                              5 ratings · Optional notes
                            </p>
                            <div className="absolute left-[14.6px] top-[64.48px] flex w-[219px] flex-col gap-[2.43px] rounded-[6.08px] bg-[#e7dffa] px-[7.3px] py-[6.08px] text-[#0e1116]">
                              <p className="text-[5.48px] font-semibold">
                                THE CREATOR ASKS
                              </p>
                              <p className="text-[7.3px]">
                                Check out the onboarding flow and mobile layout.
                              </p>
                            </div>

                            <div className="absolute left-[13.99px] top-[106.46px] flex w-[219px] items-center justify-between text-[7.91px] font-medium text-[#0e1116]">
                              <span>Ratings</span>
                              <span>1 (Good) - 5 (Best)</span>
                            </div>

                            {[
                              { label: "UI", selected: 4, top: "127.75px", rowTop: "141.13px" },
                              { label: "UX", selected: 5, top: "163.64px", rowTop: "177.03px" },
                              {
                                label: "Functionality",
                                selected: 4,
                                top: "199.53px",
                                rowTop: "212.92px",
                              },
                              {
                                label: "Responsiveness",
                                selected: 3,
                                top: "235.43px",
                                rowTop: "248.81px",
                              },
                              {
                                label: "Overall impression",
                                selected: 4,
                                top: "271.32px",
                                rowTop: "284.7px",
                              },
                            ].map((item) => (
                              <div key={item.label}>
                                <p
                                  style={{ top: item.top }}
                                  className="absolute left-[13.99px] text-[7.3px] font-medium text-[#0e1116]"
                                >
                                  {item.label}
                                </p>
                                <div
                                  style={{ top: item.rowTop }}
                                  className="absolute left-[13.99px] flex w-[175.2px] items-center justify-between"
                                >
                                  {SCALE.map((n) => (
                                    <div
                                      key={n}
                                      className={cn(
                                        "flex h-[17.64px] w-[29.2px] items-center justify-center rounded-[4.87px] text-[7.91px]",
                                        item.selected === n
                                          ? "bg-[#d8f36a] font-semibold text-[#0e1116]"
                                          : "border-[0.61px] border-[#e4e2db] bg-white text-[#0e1116]"
                                      )}
                                    >
                                      {n}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}

                            <p className="absolute left-[13.99px] top-[313.29px] text-[6.69px] font-medium text-[#4a515c]">
                              Quick tags · optional
                            </p>

                            {DRAWER_TAGS.map((tag, index) => (
                              <div
                                key={tag.label}
                                className={cn(
                                  "absolute flex h-[17.03px] items-center rounded-[8.52px] text-[6.69px] font-medium text-[#0e1116]",
                                  tag.active ? "bg-[#e7dffa]" : "bg-white",
                                  tag.widthClass,
                                  index === 0 && "left-[13.99px] top-[327.89px]",
                                  index === 1 && "left-[64.48px] top-[327.89px]",
                                  index === 2 && "left-[146px] top-[327.89px]",
                                  index === 3 && "left-[13.99px] top-[349.79px]",
                                  index === 4 && "left-[83.95px] top-[349.79px]",
                                  index === 5 && "left-[167.9px] top-[349.79px]"
                                )}
                              >
                                {tag.label}
                              </div>
                            ))}

                            <div className="absolute left-[13.99px] right-[13.99px] top-[376.56px] flex h-[21.9px] items-center rounded-[4.87px] bg-white px-[7.3px] text-[6.69px] text-[#4a515c]">
                              What stood out most? · optional
                            </div>
                            <div className="absolute left-[13.99px] right-[13.99px] top-[403.33px] flex h-[21.9px] items-center rounded-[4.87px] bg-white px-[7.3px] text-[6.69px] text-[#4a515c]">
                              One thing to improve · optional
                            </div>
                            <div className="absolute left-[13.99px] right-[13.99px] top-[448.34px] flex h-[27.98px] items-center justify-center rounded-[6.08px] bg-[#d8f36a] text-[8.52px] font-semibold text-[#0e1116]">
                              Submit impression
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="the-signal"
          className="bg-[#e7dffa] py-14 lg:pb-[64px] lg:pt-[72px]"
        >
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
              <div>
                <p className="text-[11px] font-semibold leading-[1.25] text-[#0e1116]">
                  02 / BEYOND &ldquo;LOOKS GREAT&rdquo;
                </p>
                <h2 className="mt-4 text-[30px] font-semibold leading-[1.06] text-[#0e1116] sm:text-[48px] md:mt-[21px] md:text-[60px] md:leading-[1.02] md:tracking-[-0.04em]">
                  Five ratings.
                  <br />
                  One clear view.
                </h2>
              </div>

              <p className="max-w-[560px] text-[15px] font-normal leading-[1.5] text-[#4a515c] lg:pt-[58px] lg:text-[18px]">
                Rate UI, UX, functionality, responsiveness and overall.
                <br className="hidden sm:inline" /> Optional tags and notes add
                context.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 lg:mt-[54px] lg:grid-cols-[minmax(0,1fr)_427px]">
              <div className="rounded-[16px] bg-white p-5 sm:p-7">
                <div>
                  <h3 className="text-[20px] font-semibold leading-[1.25] text-[#0e1116] sm:text-[22px]">
                    Leave an impression
                  </h3>
                  <p className="mt-1.5 text-[13px] font-normal leading-[1.25] text-[#4a515c]">
                    Simple ratings. Optional notes.
                  </p>
                </div>

                <div className="mt-5 divide-y divide-[#e4e2db] border-t border-[#e4e2db]">
                  {RATING_CATEGORIES.map((category) => {
                    const selected = scores[category.id];
                    return (
                      <div
                        key={category.id}
                        className="flex flex-col gap-3 py-4 sm:py-3.5 md:flex-row md:items-center md:justify-between"
                      >
                        <div className="flex flex-wrap items-baseline gap-2 md:grid md:flex-1 md:grid-cols-[212px_1fr] md:items-center md:gap-0">
                          <span className="text-[14px] font-semibold leading-[1.4] text-[#0e1116] md:text-[15px]">
                            {category.label}
                          </span>
                          <span className="text-[12px] font-normal leading-[1.4] text-[#4a515c] md:text-[14px]">
                            {category.subtitle}
                          </span>
                        </div>

                        <div
                          role="group"
                          aria-label={category.label}
                          className="flex items-center gap-2"
                        >
                          {SCALE.map((score) => {
                            const isSelected = selected === score;
                            return (
                              <button
                                key={score}
                                type="button"
                                onClick={() =>
                                  setScores((prev) => ({
                                    ...prev,
                                    [category.id]: score,
                                  }))
                                }
                                className={cn(
                                  "flex h-[44px] flex-1 items-center justify-center rounded-[7px] text-[14px] font-medium transition-colors md:h-[40px] md:w-[50px] md:flex-none",
                                  isSelected
                                    ? "bg-[#0e1116] text-white"
                                    : "bg-[#efede7] text-[#0e1116] hover:bg-[#e4e2db]"
                                )}
                              >
                                {score}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Button
                  variant="accent"
                  asChild
                  className="mt-4 h-[52px] w-full rounded-[10px] md:h-[48px]"
                >
                  <Link href="/review/lumen-banking">
                    <span>Submit impression</span>
                    <UpRightArrow className="size-[11px]" />
                  </Link>
                </Button>
              </div>

              <div className="rounded-[16px] bg-[#0e1116] p-5 text-white sm:p-7">
                <p className="text-[11px] font-semibold leading-[1.4] text-[#d8f36a]">
                  THE SIGNAL
                </p>
                <h3 className="mt-2.5 text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-white sm:text-[28px]">
                  Know when a number
                  <br />
                  is safe to quote.
                </h3>

                <div className="mt-6 divide-y divide-white/20 border-t border-white/20">
                  {SIGNAL_TIERS.map((tier) => (
                    <div key={tier.range} className="py-4 last:pb-0">
                      <div className="grid grid-cols-[104px_1fr] items-start gap-3 sm:grid-cols-[130px_1fr]">
                        <span
                          className={cn(
                            "text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px]",
                            tier.accentRange ? "text-[#d8f36a]" : "text-white"
                          )}
                        >
                          {tier.range}
                        </span>
                        <div>
                          <p className="text-[16px] font-semibold leading-[1.4] text-white">
                            {tier.title}
                          </p>
                          <p className="mt-0.5 text-[13px] font-normal leading-[1.4] text-white/80">
                            {tier.description}
                          </p>
                          <div className="mt-4 grid grid-cols-3 gap-2">
                            {[1, 2, 3].map((bar) => (
                              <span
                                key={bar}
                                className={cn(
                                  "h-[5px] rounded-[3px]",
                                  bar <= tier.activeBars
                                    ? "bg-[#d8f36a]"
                                    : "bg-white/20"
                                )}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[427px_minmax(0,1fr)]">
              <div className="rounded-[16px] bg-white p-5 sm:p-7">
                <div className="flex items-baseline gap-3">
                  <span className="text-[48px] font-semibold leading-[1.1] tracking-[-0.04em] text-[#0e1116] sm:text-[56px]">
                    42
                  </span>
                  <span className="text-[14px] font-normal leading-[1.4] text-[#4a515c]">
                    total impressions
                  </span>
                </div>
                <p className="mt-4 text-[17px] font-semibold leading-[1.4] text-[#0e1116]">
                  34 verified by sign-in
                </p>
                <p className="mt-1.5 text-[14px] font-normal leading-[1.4] text-[#4a515c]">
                  Both counts travel with every score.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 rounded-[16px] bg-white p-5 sm:p-7 md:grid-cols-[300px_minmax(0,1fr)] md:items-center md:gap-8">
                <div className="flex h-full flex-col justify-between">
                  <h3 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#0e1116] sm:text-[26px]">
                    Compare scores
                    <br className="hidden md:inline" /> by device.
                  </h3>
                  <p className="mt-2 text-[14px] font-normal leading-[1.4] text-[#4a515c] md:mt-0">
                    Responsiveness &middot; mean score
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="whitespace-pre text-[14px] font-medium text-[#0e1116]">
                        {`Desktop  n = 23`}
                      </span>
                      <span className="text-[22px] font-semibold leading-[1.2] text-[#0e1116] sm:text-[24px]">
                        4.5
                      </span>
                    </div>
                    <div className="mt-2 h-[8px] w-full overflow-hidden rounded-[4px] bg-[#efede7]">
                      <div className="h-full w-[90%] rounded-[4px] bg-[#0e1116]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="whitespace-pre text-[14px] font-medium text-[#0e1116]">
                        {`Mobile  n = 19`}
                      </span>
                      <span className="text-[22px] font-semibold leading-[1.2] text-[#0e1116] sm:text-[24px]">
                        3.9
                      </span>
                    </div>
                    <div className="mt-2 h-[8px] w-full overflow-hidden rounded-[4px] bg-[#efede7]">
                      <div className="h-full w-[78%] rounded-[4px] bg-[#d8f36a]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#0e1116] py-14 text-white lg:py-[88px]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-6 sm:px-10 lg:grid-cols-[540px_minmax(0,1fr)] lg:gap-8 lg:px-16">
            <div>
              <p className="text-[11px] font-semibold leading-[1.4] text-[#d8f36a]">
                03 / FROM OPINION TO EVIDENCE
              </p>
              <h2 className="mt-4 text-[32px] font-semibold leading-[1.06] text-white sm:text-[52px] md:mt-[18px] md:text-[60px] md:leading-[1.03] md:tracking-[-0.04em]">
                Compare rounds.
                <br />
                Share the numbers.
              </h2>
              <p className="mt-4 max-w-[540px] text-[15px] font-normal leading-[1.45] text-white/80 md:mt-[24px] md:text-[18px]">
                Compare scores across rounds. Choose whether to share a
                read-only results page with the review counts shown.
              </p>

              <p className="mt-8 text-[52px] font-semibold leading-[1.1] tracking-[-0.04em] text-[#d8f36a] md:mt-[64px] md:text-[80px]">
                3.9 &#8594; 4.5
              </p>
              <p className="mt-2 text-[16px] font-semibold leading-[1.4] text-white">
                +0.6 overall
              </p>
              <p className="mt-6 hidden text-[10px] font-medium leading-[1.4] text-white/78 md:block">
                EXAMPLE PROJECT DATA&nbsp;&nbsp;&middot;&nbsp;&nbsp;DIFFERENT
                REVIEWERS EACH ROUND
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end">
              <div className="relative h-[348px] w-[342px] md:hidden">
                <p className="absolute left-0 top-0 w-[100px] text-center text-[14px] font-semibold text-white">
                  Round 01
                </p>
                <p className="absolute left-0 top-[22px] w-[100px] text-center text-[12px] text-white/78">
                  28 impressions
                </p>
                <div className="absolute left-[46px] top-[58px] h-[290px] w-px bg-white/25" />

                <p className="absolute left-[132px] top-0 w-[100px] text-center text-[14px] font-semibold text-white">
                  Round 02
                </p>
                <p className="absolute left-[132px] top-[22px] w-[100px] text-center text-[12px] text-white/78">
                  42 impressions
                </p>
                <div className="absolute left-[182px] top-[58px] h-[290px] w-px bg-white/25" />

                <Image
                  alt=""
                  src="/images/landing-proposal/4ec432e64f39c32d.svg"
                  width={136}
                  height={90}
                  unoptimized
                  className="absolute left-[46px] top-[78px] block h-[90px] w-[136px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={10}
                  height={10}
                  unoptimized
                  className="absolute left-[41px] top-[163px] block size-[10px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={10}
                  height={10}
                  unoptimized
                  className="absolute left-[177px] top-[73px] block size-[10px]"
                />
                <span className="absolute left-0 top-[157px] w-[34px] text-right text-[15px] font-semibold text-white">
                  4.1
                </span>
                <span className="absolute left-[196px] top-[67px] text-[15px] font-semibold text-white">
                  4.6
                </span>
                <span className="absolute left-[226px] top-[68.5px] text-[12px] text-white">
                  UI &middot; Functionality
                </span>

                <Image
                  alt=""
                  src="/images/landing-proposal/5179086f9dc8c6eb.svg"
                  width={136}
                  height={144}
                  unoptimized
                  className="absolute left-[46px] top-[114px] block h-[144px] w-[136px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={10}
                  height={10}
                  unoptimized
                  className="absolute left-[41px] top-[253px] block size-[10px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={10}
                  height={10}
                  unoptimized
                  className="absolute left-[177px] top-[109px] block size-[10px]"
                />
                <span className="absolute left-0 top-[247px] w-[34px] text-right text-[15px] font-semibold text-white">
                  3.6
                </span>
                <span className="absolute left-[196px] top-[103px] text-[15px] font-semibold text-white">
                  4.4
                </span>
                <span className="absolute left-[226px] top-[104.5px] text-[12px] text-white">
                  UX
                </span>

                <Image
                  alt=""
                  src="/images/landing-proposal/41ae013a8a9a3c0c.svg"
                  width={136}
                  height={54}
                  unoptimized
                  className="absolute left-[46px] top-[78px] block h-[54px] w-[136px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={10}
                  height={10}
                  unoptimized
                  className="absolute left-[41px] top-[127px] block size-[10px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={10}
                  height={10}
                  unoptimized
                  className="absolute left-[177px] top-[73px] block size-[10px]"
                />
                <span className="absolute left-0 top-[121px] w-[34px] text-right text-[15px] font-semibold text-white">
                  4.3
                </span>

                <Image
                  alt=""
                  src="/images/landing-proposal/b4d9a1e3c4bb21f5.svg"
                  width={136}
                  height={162}
                  unoptimized
                  className="absolute left-[46px] top-[150px] block h-[162px] w-[136px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={10}
                  height={10}
                  unoptimized
                  className="absolute left-[41px] top-[307px] block size-[10px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={10}
                  height={10}
                  unoptimized
                  className="absolute left-[177px] top-[145px] block size-[10px]"
                />
                <span className="absolute left-0 top-[301px] w-[34px] text-right text-[15px] font-semibold text-white">
                  3.3
                </span>
                <span className="absolute left-[196px] top-[139px] text-[15px] font-semibold text-white">
                  4.2
                </span>
                <span className="absolute left-[226px] top-[140.5px] text-[12px] text-white">
                  Responsiveness
                </span>
              </div>

              <p className="mt-8 text-[10px] font-medium leading-[1.4] text-white/78 md:hidden">
                EXAMPLE PROJECT DATA&nbsp;&nbsp;&middot;&nbsp;&nbsp;DIFFERENT
                REVIEWERS EACH ROUND
              </p>

              <div className="relative hidden h-[460px] w-[595px] max-w-full md:block">
                <p className="absolute left-0 top-0 w-[160px] text-center text-[15px] font-semibold text-white">
                  Round 01
                </p>
                <p className="absolute left-0 top-[24px] w-[160px] text-center text-[13px] text-white/78">
                  28 impressions
                </p>
                <div className="absolute left-[80px] top-[66px] h-[392px] w-px bg-white/25" />

                <p className="absolute left-[330px] top-0 w-[160px] text-center text-[15px] font-semibold text-white">
                  Round 02
                </p>
                <p className="absolute left-[330px] top-[24px] w-[160px] text-center text-[13px] text-white/78">
                  42 impressions
                </p>
                <div className="absolute left-[410px] top-[66px] h-[392px] w-px bg-white/25" />

                <Image
                  alt=""
                  src="/images/landing-proposal/4ec432e64f39c32d.svg"
                  width={331}
                  height={118}
                  unoptimized
                  className="absolute left-[80px] top-[91px] block h-[115px] w-[330px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={12}
                  height={12}
                  unoptimized
                  className="absolute left-[74px] top-[200px] block size-[12px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={12}
                  height={12}
                  unoptimized
                  className="absolute left-[404px] top-[85px] block size-[12px]"
                />
                <span className="absolute left-[10px] top-[193px] w-[50px] text-right text-[18px] font-semibold text-white">
                  4.1
                </span>
                <span className="absolute left-[432px] top-[78px] text-[18px] font-semibold text-white">
                  4.6
                </span>
                <span className="absolute left-[474px] top-[80px] text-[15px] text-white">
                  UI &middot; Functionality
                </span>

                <Image
                  alt=""
                  src="/images/landing-proposal/5179086f9dc8c6eb.svg"
                  width={331}
                  height={187}
                  unoptimized
                  className="absolute left-[80px] top-[137px] block h-[184px] w-[330px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={12}
                  height={12}
                  unoptimized
                  className="absolute left-[74px] top-[315px] block size-[12px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={12}
                  height={12}
                  unoptimized
                  className="absolute left-[404px] top-[131px] block size-[12px]"
                />
                <span className="absolute left-[10px] top-[308px] w-[50px] text-right text-[18px] font-semibold text-white">
                  3.6
                </span>
                <span className="absolute left-[432px] top-[124px] text-[18px] font-semibold text-white">
                  4.4
                </span>
                <span className="absolute left-[474px] top-[126px] text-[15px] text-white">
                  UX
                </span>

                <Image
                  alt=""
                  src="/images/landing-proposal/41ae013a8a9a3c0c.svg"
                  width={331}
                  height={72}
                  unoptimized
                  className="absolute left-[80px] top-[91px] block h-[69px] w-[330px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={12}
                  height={12}
                  unoptimized
                  className="absolute left-[74px] top-[154px] block size-[12px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={12}
                  height={12}
                  unoptimized
                  className="absolute left-[404px] top-[85px] block size-[12px]"
                />
                <span className="absolute left-[10px] top-[147px] w-[50px] text-right text-[18px] font-semibold text-white">
                  4.3
                </span>

                <Image
                  alt=""
                  src="/images/landing-proposal/b4d9a1e3c4bb21f5.svg"
                  width={332}
                  height={210}
                  unoptimized
                  className="absolute left-[80px] top-[183px] block h-[207px] w-[330px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={12}
                  height={12}
                  unoptimized
                  className="absolute left-[74px] top-[384px] block size-[12px]"
                />
                <Image
                  alt=""
                  src="/images/landing-proposal/df8c429433ddc47d.svg"
                  width={12}
                  height={12}
                  unoptimized
                  className="absolute left-[404px] top-[177px] block size-[12px]"
                />
                <span className="absolute left-[10px] top-[377px] w-[50px] text-right text-[18px] font-semibold text-white">
                  3.3
                </span>
                <span className="absolute left-[432px] top-[170px] text-[18px] font-semibold text-white">
                  4.2
                </span>
                <span className="absolute left-[474px] top-[172px] text-[15px] text-white">
                  Responsiveness
                </span>
              </div>
            </div>
          </div>
        </section>

        <section id="questions" className="bg-white py-14 lg:py-[72px]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-6 sm:px-10 lg:grid-cols-[1fr_626px] lg:gap-12 lg:px-16">
            <div>
              <p className="text-[11px] font-semibold leading-[1.25] text-[#0e1116]">
                A FEW GOOD QUESTIONS
              </p>
              <h2 className="mt-4 text-[30px] font-semibold leading-[1.15] text-[#0e1116] sm:text-[42px] md:mt-[19px] md:text-[48px] md:leading-[1.25] md:tracking-[-0.04em]">
                Before you hit share.
              </h2>
            </div>

            <dl className="divide-y divide-[#e4e2db]">
              {FAQ_ITEMS.map((item) => (
                <div key={item.question} className="py-5 first:pt-0 last:pb-0">
                  <dt className="text-[17px] font-semibold leading-[1.25] text-[#0e1116]">
                    {item.question}
                  </dt>
                  <dd className="mt-2.5 text-[14px] font-normal leading-[1.4] text-[#4a515c] md:text-[13px]">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="get-started" className="relative overflow-hidden bg-[#d8f36a]">
          <div className="relative mx-auto max-w-[1440px] px-6 pb-0 pt-14 sm:px-10 md:min-h-[420px] md:pb-14 md:pt-[72px] lg:px-16">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute left-[620px] top-[-90px] h-[716px] w-[1009px] overflow-hidden"
            >
              <Image
                src="/images/landing-proposal/12b5b88e33c04932.png"
                alt=""
                width={1009}
                height={1351}
                unoptimized
                className="absolute left-0 top-[-45.83%] h-[188.68%] w-full max-w-none"
              />
            </div>

            <div className="relative z-10 flex flex-col items-start">
              <p className="text-[11px] font-semibold leading-[1.25] text-[#0e1116]">
                TRACK THE NEXT ROUND.
              </p>
              <h2 className="mt-4 text-[34px] font-semibold leading-[1.06] text-[#0e1116] sm:text-[54px] md:mt-[22px] md:text-[66px] md:leading-[0.99] md:tracking-[-0.04em]">
                Collect ratings.
                <br />
                Track improvement.
              </h2>

              <Button
                asChild
                className="mt-6 h-[48px] w-full justify-center gap-2 rounded-[9px] md:mt-[42px] md:w-[284px]"
              >
                <Link href="/auth">
                  <span>Start with Google</span>
                  <UpRightArrow className="size-[11px]" />
                </Link>
              </Button>

              <p className="mt-4 text-[12px] font-normal leading-[1.25] text-[#0e1116]">
                One link for ratings and optional notes.
              </p>

              <div className="relative mt-5 h-[210px] w-full overflow-hidden md:hidden">
                <Image
                  src="/images/cta-crystals.png"
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#f5f4f0]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-6 py-8 sm:px-10 md:min-h-[116px] md:flex-row md:items-center lg:px-16">
          <ImpressionLogo />

          <p className="text-[13px] font-normal leading-[1.25] text-[#4a515c] md:text-[14px]">
            Ratings. Counts. Round-by-round progress.
          </p>

          <div className="flex items-center gap-6 text-[12px] font-normal leading-[1.25] text-[#4a515c]">
            <Link
              href="#questions"
              className="transition-colors hover:text-[#0e1116]"
            >
              Privacy
            </Link>
            <Link
              href="#questions"
              className="transition-colors hover:text-[#0e1116]"
            >
              Terms
            </Link>
            <span>&copy; 2026 Impression</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
