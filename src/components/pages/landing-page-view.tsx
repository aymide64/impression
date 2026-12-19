import Image from "next/image";
import Link from "next/link";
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
    number: "01",
    title: "Drop your link",
    description: "Add a live website, app, prototype or portfolio URL.",
  },
  {
    number: "02",
    title: "Pass it around",
    description: "Share one review link. Require sign-in only at submission, if you choose.",
  },
  {
    number: "03",
    title: "Compare the numbers",
    description: "See five ratings and their sample sizes. Track changes across rounds.",
  },
];

interface RatingCategory {
  id: string;
  desktopLabel: string;
  mobileLabel: string;
  defaultValue: number;
  mobileOnly?: boolean;
}

const PREVIEW_CATEGORIES: RatingCategory[] = [
  {
    id: "visual",
    desktopLabel: "Visual design & polish",
    mobileLabel: "UI · Visual design & polish",
    defaultValue: 4,
  },
  {
    id: "clarity",
    desktopLabel: "Clarity & flow",
    mobileLabel: "UX · Clarity & flow",
    defaultValue: 5,
  },
  {
    id: "works",
    desktopLabel: "Works as expected",
    mobileLabel: "Functionality",
    defaultValue: 4,
  },
  {
    id: "responsiveness",
    desktopLabel: "Responsiveness",
    mobileLabel: "Responsiveness",
    defaultValue: 4,
    mobileOnly: true,
  },
  {
    id: "overall",
    desktopLabel: "Overall impression",
    mobileLabel: "Overall impression",
    defaultValue: 4,
    mobileOnly: true,
  },
];

const SCALE = [1, 2, 3, 4, 5] as const;

const MOBILE_CONTROLS = [
  {
    title: "Verified is visible",
    description:
      "Google-signed-in submissions are marked Verified, shown as a subset of the total.",
  },
  {
    title: "One reviewer, one entry",
    description:
      "A redo updates the existing impression for that round instead of adding another.",
  },
  {
    title: "Flag suspicious entries",
    description:
      "Choose which flagged entries to exclude from scores. Keep a visible record.",
  },
  {
    title: "Publish only when ready",
    description:
      "Choose the round on your public read-only page. Reviewer notes stay private.",
  },
];

const DESKTOP_FAQ = [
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
];

const MOBILE_FAQ = [
  {
    question: "What can I share?",
    answer: "Any live website, web app, portfolio or prototype link.",
  },
  {
    question: "Do reviewers need an account?",
    answer:
      "Only when you require Google sign-in at submission. They return to the same project, not a dashboard.",
  },
  {
    question: "What if my project won’t embed?",
    answer:
      "Reviewers can open it in a new tab and return to rate. Unreachable links show a clear error.",
  },
];

export default function LandingPageView() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="w-full bg-[#f5f4f0]">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
          <div className="flex h-[84px] items-center justify-between md:h-[88px] md:border-b md:border-[#e4e2db]">
            <ImpressionLogo compact className="md:hidden" />
            <ImpressionLogo className="hidden md:inline-flex" />

            <div className="flex items-center gap-4 md:hidden">
              <Button variant="outline" asChild className="h-[44px] w-[82px]">
                <Link href="/auth">Sign in</Link>
              </Button>
            </div>

            <div className="hidden md:flex items-center gap-8 lg:gap-10">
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
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#f5f4f0]">
          <div className="mx-auto max-w-[1440px] relative px-6 sm:px-10 lg:px-16">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute left-[378px] top-[-35px] h-[1047px] w-[1475px] overflow-hidden"
            >
              <Image
                src="/images/hero-crystals.png"
                alt=""
                width={1475}
                height={1975}
                priority
                unoptimized
                className="absolute left-0 top-[-45.83%] h-[188.68%] w-full max-w-none"
              />
            </div>

            <div className="relative z-10 flex flex-col justify-center pb-6 pt-5 md:min-h-[640px] md:py-16 lg:min-h-[795px] lg:max-w-[680px] lg:py-24">
              <p className="text-[11px] font-semibold leading-[1.45] text-[#4a515c] md:text-[12px] md:leading-[1.25] md:text-[#0e1116]">
                PROJECT FEEDBACK, IN NUMBERS
              </p>

              <h1 className="mt-5 text-[44px] font-semibold leading-[1.06] text-[#0e1116] sm:text-[64px] md:mt-4 md:leading-[0.98] md:tracking-[-0.04em] lg:text-[94px]">
                Numbers, not
                <br />
                scattered
                <br />
                comments.
              </h1>

              <p className="mt-5 text-[16px] font-normal leading-[1.45] text-[#0e1116] md:mt-6 md:max-w-none md:text-[20px] md:text-[#4a515c]">
                <span className="md:whitespace-nowrap">
                  Collect ratings in five areas. See the counts behind each
                  score.
                </span>
                <br className="hidden md:inline" /> Compare results as your
                project improves.
              </p>

              <div className="mt-5 flex flex-col items-start gap-4 md:mt-14">
                <Button variant="accent" asChild className="w-full md:w-[230px]">
                  <Link href="/auth">Start a project</Link>
                </Button>
                <p className="text-[12px] font-normal leading-[1.45] text-[#4a515c] md:text-[13px] md:leading-[1.25]">
                  One project link. A short, simple review.
                </p>
              </div>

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

        <div className="w-full bg-[#0e1116]">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-6 text-white md:hidden">
            <p className="text-[11px] font-semibold leading-[1.45]">
              FIVE SIMPLE RATINGS. OPTIONAL NOTES.
            </p>
            <p className="text-[13px] font-normal leading-[1.45]">
              Total and verified counts, shown together.
            </p>
          </div>

          <div className="mx-auto hidden max-w-[1440px] grid-cols-3 gap-8 px-10 py-[26px] text-[12px] font-semibold leading-[1.25] text-[#d8f36a] md:grid lg:px-16">
            <p className="flex items-center gap-2.5">
              <UpRightArrow className="size-[10px]" />
              <span>REVIEW A LIVE PROJECT</span>
            </p>
            <p>FIVE SIMPLE RATINGS. OPTIONAL NOTES.</p>
            <p>TOTAL AND VERIFIED COUNTS, SHOWN TOGETHER.</p>
          </div>
        </div>

        <section
          id="how-it-works"
          className="bg-white py-6 md:bg-[#f5f4f0] md:py-12 lg:py-[48px]"
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-5 px-6 sm:px-10 md:gap-10 lg:min-h-[224px] lg:grid-cols-[456px_1fr] lg:gap-0 lg:px-16">
            <div>
              <p className="text-[11px] font-semibold leading-[1.45] text-[#4a515c] md:leading-[1.25] md:text-[#0e1116]">
                01 / THE PROCESS
              </p>
              <h2 className="mt-5 text-[30px] font-semibold leading-[1.06] text-[#0e1116] md:mt-[20px] md:leading-[1.05] sm:text-[39px]">
                One review link.
                <br />
                Clear project ratings.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-[30px]">
              {PROCESS_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="flex flex-row items-start gap-3 md:flex-col md:gap-0"
                >
                  <span className="w-[30px] shrink-0 text-[13px] font-semibold leading-[1.45] text-[#4a515c] md:w-auto md:text-[16px] md:font-medium md:leading-[1.25] md:text-[#0e1116]">
                    {step.number}
                  </span>
                  <div className="hidden md:block mt-4 h-px w-full bg-[#e4e2db]" />
                  <div className="flex-1">
                    <h3 className="text-[18px] font-semibold leading-[1.45] text-[#0e1116] md:mt-6 md:text-[21px] md:leading-[1.25]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[14px] font-normal leading-[1.45] text-[#4a515c] md:mt-4 md:text-[15px] md:leading-[1.5]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="the-signal"
          className="bg-[#e7dffa] py-6 md:pt-[32px] md:pb-[35px]"
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-5 px-6 sm:px-10 md:gap-12 lg:grid-cols-[1fr_584px] lg:gap-16 lg:px-16">
            <div className="flex flex-col pt-0 md:pt-[8px]">
              <div>
                <p className="text-[11px] font-semibold leading-[1.45] text-[#4a515c] md:leading-[1.25] md:text-[#0e1116]">
                  02 / BEYOND &ldquo;LOOKS GREAT&rdquo;
                </p>
                <h2 className="mt-5 text-[30px] font-semibold leading-[1.06] text-[#0e1116] md:mt-[28px] md:leading-[1.02] md:tracking-[-0.04em] sm:text-[52px] lg:text-[60px]">
                  Five ratings.
                  <br />
                  One clear view.
                </h2>
                <p className="mt-5 max-w-[520px] text-[15px] font-normal leading-[1.45] text-[#0e1116] md:mt-[29px] md:text-[18px] md:leading-[1.5] md:text-[#4a515c]">
                  Rate UI, UX, functionality, responsiveness and overall.
                  <br className="hidden sm:inline" /> Optional tags and notes
                  add context.
                </p>
              </div>

              <p className="hidden md:block text-[10px] font-semibold leading-[1.25] text-[#0e1116] md:mt-[55px]">
                UI&nbsp;&nbsp;/&nbsp;&nbsp;UX&nbsp;&nbsp;/&nbsp;&nbsp;FUNCTIONALITY&nbsp;&nbsp;/&nbsp;&nbsp;RESPONSIVENESS&nbsp;&nbsp;/&nbsp;&nbsp;OVERALL
              </p>
            </div>

            <div className="rounded-[12px] bg-white p-4 md:rounded-[16px] md:p-6">
              <div>
                <h3 className="text-[20px] font-semibold leading-[1.45] text-[#0e1116] md:text-[22px] md:leading-[1.25]">
                  Leave an impression
                </h3>
                <p className="hidden md:block mt-1.5 text-[13px] font-normal leading-[1.25] text-[#4a515c]">
                  Simple ratings. Optional notes.
                </p>
              </div>

              <div className="mt-3.5 space-y-3.5 md:mt-[24px] md:space-y-[27px]">
                {PREVIEW_CATEGORIES.map((category) => {
                  const selected = category.defaultValue;
                  return (
                    <div
                      key={category.id}
                      className={cn(
                        "flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3",
                        category.mobileOnly ? "flex md:hidden" : "flex"
                      )}
                    >
                      <span className="text-[12px] font-medium leading-[1.45] text-[#0e1116] md:hidden">
                        {category.mobileLabel}
                      </span>
                      <span className="hidden text-[14px] font-medium leading-[1.25] text-[#0e1116] md:inline">
                        {category.desktopLabel}
                      </span>

                      <div
                        className="flex items-center gap-[7px] md:gap-[8px]"
                        aria-label={category.desktopLabel}
                      >
                        {SCALE.map((score) => {
                          const isSelected = selected === score;
                          return (
                            <div
                              key={score}
                              className={cn(
                                "flex h-[44px] flex-1 select-none items-center justify-center rounded-[6px] text-[14px] font-semibold leading-[1.45] md:h-[38px] md:w-[42px] md:flex-none md:rounded-[7px] md:font-medium md:leading-[1.25]",
                                isSelected
                                  ? "bg-[#0e1116] text-white"
                                  : "bg-[#efede7] text-[#0e1116]"
                              )}
                            >
                              {score}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-3.5 text-[12px] font-normal leading-[1.45] text-[#4a515c] md:hidden">
                Five ratings. Tags and notes are optional.
              </p>

              <div
                aria-hidden="true"
                className="hidden md:flex mt-[36px] h-[48px] w-full select-none items-center justify-center gap-2 rounded-[9px] bg-[#d8f36a] px-4 py-[10px] text-[14px] font-semibold text-[#0e1116]"
              >
                <span>Submit impression</span>
                <UpRightArrow className="size-[11px]" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#f5f4f0]">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
            <div className="grid grid-cols-1 items-center gap-5 py-6 md:gap-10 md:py-10 lg:min-h-[300px] lg:grid-cols-[1fr_621px] lg:gap-12 lg:py-8">
              <div>
                <p className="text-[11px] font-semibold leading-[1.45] text-[#4a515c] md:leading-[1.25] md:text-[#0e1116]">
                  03 / FROM OPINION TO EVIDENCE
                </p>
                <h2 className="mt-5 text-[30px] font-semibold leading-[1.06] text-[#0e1116] md:mt-6 md:leading-[1.03] md:tracking-[-0.04em] sm:text-[46px] lg:text-[53px]">
                  Compare rounds.
                  <br />
                  Share the numbers.
                </h2>
                <p className="mt-5 max-w-[560px] text-[15px] font-normal leading-[1.45] text-[#4a515c] md:mt-6 md:text-[16px] md:leading-[1.4]">
                  <span className="hidden md:inline">
                    Compare scores across rounds.{" "}
                  </span>
                  Choose whether to share
                  <br className="hidden sm:inline" /> a read-only results page
                  with the review counts shown.
                </p>
              </div>

              <div className="rounded-[14px] bg-[#0e1116] p-5 text-white md:rounded-[16px] md:p-6">
                <p className="text-[11px] font-semibold leading-[1.45] text-white md:leading-[1.25] md:text-[#d8f36a]">
                  <span className="md:hidden">LUMEN BANKING / ROUND 02</span>
                  <span className="hidden md:inline">
                    LUMEN BANKING REDESIGN&nbsp;&nbsp;/&nbsp;&nbsp;ROUND 02
                  </span>
                </p>

                <div className="mt-3 flex flex-col gap-3 md:mt-7 md:grid md:grid-cols-[352px_1fr] md:gap-0">
                  <div>
                    <p className="text-[52px] font-semibold leading-[1.06] text-white md:text-[60px] md:leading-none md:tracking-[-0.04em]">
                      4.5 / 5
                    </p>
                    <p className="mt-3 text-[13px] font-normal leading-[1.45] text-white md:mt-4 md:text-[14px] md:leading-[1.25]">
                      <span className="md:hidden">
                        42 total impressions &middot; 34 verified
                      </span>
                      <span className="hidden md:inline">
                        42 total &middot; 34 verified impressions
                      </span>
                    </p>
                  </div>

                  <div>
                    <p className="hidden md:block text-[60px] font-semibold leading-none tracking-[-0.04em] text-white">
                      88%
                    </p>
                    <p className="text-[15px] font-medium leading-[1.45] text-white md:mt-4 md:text-[14px] md:font-normal md:leading-[1.25]">
                      <span className="md:hidden">
                        88% rated it 4 or 5 overall
                      </span>
                      <span className="hidden md:inline">
                        rated it 4 or 5 overall
                      </span>
                    </p>
                  </div>
                </div>

                <div className="hidden md:block mt-6 h-px w-full bg-[#4a515c]" />

                <p className="hidden md:block mt-4 text-[9px] font-medium leading-[1.25] text-white">
                  EXAMPLE PROJECT DATA&nbsp;&nbsp;&middot;&nbsp;&nbsp;NOT AN
                  ENDORSEMENT
                </p>
              </div>

              <div className="flex flex-col gap-5 md:hidden">
                <div className="flex flex-col gap-2 rounded-[10px] bg-white p-4">
                  <p className="text-[32px] font-semibold leading-[1.06] text-[#0e1116]">
                    3.9 &#8594; 4.5
                  </p>
                  <p className="text-[12px] font-medium leading-[1.45] text-[#0e1116]">
                    Round 01: 28 impressions &middot; Round 02: 42
                  </p>
                  <p className="text-[13px] font-normal leading-[1.45] text-[#4a515c]">
                    +0.6 points. Different reviewer samples; not a promise of
                    certainty.
                  </p>
                </div>
                <div>
                  <p className="text-[16px] font-semibold leading-[1.45] text-[#0e1116]">
                    Automated speed: 92 / 100
                  </p>
                  <p className="mt-1 text-[12px] font-normal leading-[1.45] text-[#4a515c]">
                    A separate test, never mixed into human ratings. Example
                    project data.
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden md:block border-t border-[#e4e2db] py-11 lg:min-h-[220px]">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-[686px_1fr] lg:gap-0">
                <div>
                  <h3 className="text-[32px] font-semibold leading-[1.06] text-[#0e1116] sm:text-[39px]">
                    Simple to review.
                    <br />
                    Yours to control.
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10">
                  <div>
                    <h4 className="text-[19px] font-semibold leading-[1.25] text-[#0e1116]">
                      Sign in only to submit
                    </h4>
                    <p className="mt-4 text-[15px] font-normal leading-[1.5] text-[#4a515c]">
                      Optional unless the owner requires it.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-[19px] font-semibold leading-[1.25] text-[#0e1116]">
                      You control the link
                    </h4>
                    <p className="mt-4 text-[15px] font-normal leading-[1.5] text-[#4a515c]">
                      Set sign-in and public visibility per project.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-6 py-6 md:hidden">
            <div className="flex flex-col gap-5">
              <p className="text-[11px] font-semibold leading-[1.45] text-[#4a515c]">
                04 / YOUR PROJECT, YOUR CONTROLS
              </p>
              <h3 className="text-[30px] font-semibold leading-[1.06] text-[#0e1116]">
                Simple to review.
                <br />
                Yours to control.
              </h3>
              {MOBILE_CONTROLS.map((item) => (
                <div key={item.title} className="flex flex-col gap-1.5">
                  <h4 className="text-[17px] font-semibold leading-[1.45] text-[#0e1116]">
                    {item.title}
                  </h4>
                  <p className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="questions"
          className="bg-[#f5f4f0] py-6 md:bg-white md:py-10 lg:py-8"
        >
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
            <div className="flex flex-col gap-5 md:hidden">
              <h2 className="text-[29px] font-semibold leading-[1.06] text-[#0e1116]">
                Before you hit share.
              </h2>
              <dl className="flex flex-col gap-5">
                {MOBILE_FAQ.map((item) => (
                  <div key={item.question} className="flex flex-col gap-1.5">
                    <dt className="text-[16px] font-semibold leading-[1.45] text-[#0e1116]">
                      {item.question}
                    </dt>
                    <dd className="text-[14px] font-normal leading-[1.45] text-[#4a515c]">
                      {item.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="hidden md:grid grid-cols-1 gap-10 lg:min-h-[268px] lg:grid-cols-[1fr_649px] lg:gap-12">
              <div className="pt-1">
                <p className="text-[11px] font-semibold leading-[1.25] text-[#0e1116]">
                  A FEW GOOD QUESTIONS
                </p>
                <h2 className="mt-7 text-[34px] font-semibold leading-[1.25] tracking-[-0.04em] text-[#0e1116] sm:text-[42px]">
                  Before you hit share.
                </h2>
              </div>

              <dl className="divide-y divide-[#e4e2db] border-b border-[#e4e2db]">
                {DESKTOP_FAQ.map((item) => (
                  <div key={item.question} className="py-5 first:pt-0">
                    <dt className="text-[17px] font-semibold leading-[1.25] text-[#0e1116]">
                      {item.question}
                    </dt>
                    <dd className="mt-2.5 text-[13px] font-normal leading-[1.4] text-[#4a515c]">
                      {item.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section
          id="get-started"
          className="relative overflow-hidden bg-[#d5f862] md:bg-[#d8f36a]"
        >
          <div className="mx-auto max-w-[1440px] relative px-6 py-6 sm:px-10 md:py-10 lg:min-h-[280px] lg:px-16 lg:py-9">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute left-[691px] top-[-114px] h-[716px] w-[1009px] overflow-hidden"
            >
              <Image
                src="/images/cta-crystals.png"
                alt=""
                width={1009}
                height={1351}
                unoptimized
                className="absolute left-0 top-[-45.83%] h-[188.68%] w-full max-w-none"
              />
            </div>

            <div className="relative z-10 flex flex-col justify-between gap-5 md:gap-8 lg:flex-row lg:items-end">
              <div>
                <p className="text-[11px] font-semibold leading-[1.45] text-[#4a515c] md:leading-[1.25] md:text-[#0e1116]">
                  TRACK THE NEXT ROUND.
                </p>
                <h2 className="mt-5 text-[34px] font-semibold leading-[1.06] text-[#0e1116] md:mt-6 sm:text-[54px] md:leading-[0.99] md:tracking-[-0.04em] lg:text-[66px]">
                  Collect ratings.
                  <br />
                  Track improvement.
                </h2>
              </div>

              <div className="flex flex-col items-start gap-5 md:gap-3.5 lg:pb-1">
                <Button
                  variant="outline"
                  asChild
                  className="w-full justify-center md:hidden"
                >
                  <Link href="/auth">Start with Google</Link>
                </Button>

                <Button
                  asChild
                  className="hidden md:inline-flex w-[284px] justify-center gap-2"
                >
                  <Link href="/auth">
                    <span>Start with Google</span>
                    <UpRightArrow className="size-[11px]" />
                  </Link>
                </Button>

                <p className="text-[12px] font-normal leading-[1.45] text-[#0e1116] md:leading-[1.25]">
                  One link for ratings and optional notes.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#f5f4f0]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-5 px-6 py-6 sm:flex-row sm:items-center sm:px-10 md:gap-4 md:py-10 lg:min-h-[116px] lg:px-16">
          <span className="md:hidden text-[19px] font-semibold leading-[1.45] text-[#0e1116]">
            impression
          </span>
          <ImpressionLogo className="hidden md:inline-flex" />

          <p className="text-[12px] font-normal leading-[1.45] text-[#4a515c] md:text-[14px] md:leading-[1.25]">
            Ratings. Counts. Round-by-round progress.
          </p>

          <div className="flex items-center gap-6 text-[12px] font-normal leading-[1.45] text-[#4a515c] md:leading-[1.25]">
            <Link
              href="#questions"
              className="hover:text-[#0e1116] transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="#questions"
              className="hover:text-[#0e1116] transition-colors"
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
