import Link from "next/link";
import { Button } from "@/components/ui/button";
import { WorkspaceShell } from "@/components/shared/workspace-shell";

const FIVE_AREAS = [
  "UI & visual polish",
  "UX & clarity",
  "Functionality",
  "Responsiveness",
  "Overall impression",
];

const HOW_IT_WORKS_CARDS = [
  {
    title: "1 / Paste a live URL",
    body: "Web app, portfolio, landing page or prototype.",
  },
  {
    title: "2 / Share your review link",
    body: "Send it to your community or your next client.",
  },
  {
    title: "3 / Compare rounds",
    body: "Keep past results. See changes in the next round.",
  },
];

function RightArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className="inline-block size-[11px] shrink-0"
    >
      <path
        d="M6.5 2.2L10.3 6L6.5 9.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M1.5 6H9.9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export default function WelcomePage() {
  return (
    <WorkspaceShell>
      <div className="mx-auto max-w-[1216px] px-6 py-6 sm:px-10 lg:px-8 lg:py-8 xl:pl-[48px] xl:pr-[56px]">
        <p className="text-[11px] font-medium leading-[1.35] text-[#4a515c]">
          WORKSPACE / WELCOME
        </p>

        <h1 className="mt-5 text-[34px] font-semibold leading-[1.35] text-[#0e1116] sm:text-[48px] lg:mt-[41px]">
          Start collecting
          <br />
          project ratings.
        </h1>

        <div className="mt-8 grid grid-cols-1 gap-8 rounded-[20px] bg-[#e7dffa] p-6 sm:p-9 lg:mt-[46px] lg:min-h-[366px] lg:grid-cols-[1fr_348px] lg:items-center lg:py-7">
          <div>
            <p className="text-[52px] font-semibold leading-[1.35] text-[#0e1116] sm:text-[70px]">
              01
            </p>
            <h2 className="mt-3 text-[26px] font-semibold leading-[1.35] text-[#0e1116] sm:text-[33px] lg:mt-[14px]">
              Add your project.
              <br />
              Collect five ratings.
            </h2>
            <p className="mt-4 max-w-[540px] text-[14px] font-normal leading-[1.35] text-[#4a515c] sm:text-[15px] lg:mt-[17px]">
              Collect ratings and optional notes through one link.
              <br className="hidden sm:inline" /> See totals, verified counts
              and round comparisons.
            </p>
          </div>

          <div className="rounded-[14px] bg-white p-6">
            <h3 className="text-[16px] font-semibold leading-[1.35] text-[#0e1116]">
              Five areas to rate
            </h3>
            <ul className="mt-4 divide-y divide-[#e4e2db]">
              {FIVE_AREAS.map((area) => (
                <li
                  key={area}
                  className="flex items-center justify-between py-2.5 text-[13px] font-medium text-[#0e1116]"
                >
                  <span>{area}</span>
                  <RightArrow />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-7 lg:mt-[29px]">
          <Button variant="accent" asChild className="h-[44px] w-full rounded-[10px] sm:w-[280px]">
            <Link href="/projects/new">+ Add your first project</Link>
          </Button>
          <p className="text-[12px] font-normal leading-[1.35] text-[#4a515c]">
            Browse without sign-in. Require it only at submission if you choose.
          </p>
        </div>

        <p className="mt-12 text-[11px] font-semibold leading-[1.35] text-[#4a515c] lg:mt-[64px]">
          HOW IT WORKS
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 lg:mt-[26px]">
          {HOW_IT_WORKS_CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-[14px] bg-white pl-[22px] pr-[18px] py-[22px] min-h-[134px]"
            >
              <h3 className="text-[16px] font-semibold leading-[1.35] text-[#0e1116]">
                {card.title}
              </h3>
              <p className="mt-3 text-[13px] font-normal leading-[1.35] text-[#4a515c] xl:whitespace-nowrap">
                {card.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}
