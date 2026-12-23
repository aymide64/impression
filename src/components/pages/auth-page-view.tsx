import Image from "next/image";
import Link from "next/link";
import { ImpressionLogo } from "@/components/shared/impression-logo";

function LeftArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className="inline-block size-[11px] shrink-0"
    >
      <path
        d="M5.5 2.2L1.7 6L5.5 9.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M2.1 6H10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-[#f5f4f0] lg:grid lg:grid-cols-[744fr_696fr]">
      <section className="hidden lg:flex flex-col bg-[#e7dffa] px-6 py-8 sm:px-12 sm:py-12 lg:px-16 lg:pt-[56px] lg:pb-[53px]">
        <div className="mx-auto flex w-full max-w-[616px] flex-1 flex-col">
          <div>
            <ImpressionLogo href="/" compact className="md:hidden" />
            <ImpressionLogo href="/" className="hidden md:inline-flex" />

            <p className="mt-10 text-[11px] font-semibold leading-[1.25] text-[#0e1116] lg:mt-[77px]">
              PROJECT RATINGS. TRANSPARENT COUNTS.
            </p>

            <h1 className="mt-5 text-[44px] font-semibold leading-[0.99] tracking-[-0.04em] text-[#0e1116] sm:text-[64px] lg:-ml-[6px] lg:mt-[33px] lg:text-[83px]">
              Your projects.
              <br />
              Your ratings.
              <br />
              Your progress.
            </h1>

            <p className="mt-6 text-[17px] font-normal leading-[1.45] text-[#4a515c] sm:text-[21px] lg:mt-[47px]">
              Collect ratings in five areas.
              <br />
              Compare each round with the last.
            </p>
          </div>

          <div className="mt-10 lg:mt-[76px]">
            <div className="rounded-[18px] bg-[#0e1116] p-6 text-white lg:min-h-[257px]">
              <p className="text-[11px] font-semibold leading-[1.25] text-[#d8f36a]">
                LUMEN BANKING REDESIGN
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-[351px_1fr] sm:items-start lg:mt-[29px] lg:gap-0">
                <div>
                  <div className="flex items-baseline gap-2 lg:-ml-1">
                    <span className="text-[64px] font-semibold leading-none tracking-[-0.04em] sm:text-[96px]">
                      4.5
                    </span>
                    <span className="text-[20px] font-normal text-white sm:text-[24px]">
                      / 5
                    </span>
                  </div>
                  <p className="mt-6 text-[15px] font-medium leading-[1.25] text-white sm:text-[16px] lg:mt-[36px]">
                    42 total impressions &middot; 34 verified
                  </p>
                </div>

                <div className="lg:pt-[16px]">
                  <p className="text-[40px] font-semibold leading-[1.25] tracking-[-0.04em] text-[#d8f36a] sm:text-[49px]">
                    88%
                  </p>
                  <p className="mt-[2px] text-[13px] font-normal leading-[1.25] text-white">
                    rated it 4 or 5 overall
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-6 text-[10px] font-medium leading-[1.25] text-[#0e1116] lg:mt-[34px]">
              EXAMPLE PROJECT DATA &middot; COUNTS SHOWN WITH SCORES
            </p>
          </div>
        </div>
      </section>

      <section className="flex min-h-screen lg:min-h-0 flex-col px-6 py-8 sm:px-12 sm:py-10 lg:px-[88px] lg:pt-[54px] lg:pb-[52px]">
        <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-between lg:justify-start">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[13px] font-medium leading-[1.25] text-[#0e1116] hover:opacity-70"
            >
              <LeftArrow />
              <span>Back to Impression</span>
            </Link>
          </div>

          <div className="my-8 lg:my-0 lg:mt-[174px]">
            <p className="text-[11px] font-semibold leading-[1.25] text-[#0e1116]">
              OWNER SIGN-IN
            </p>

            <h2 className="mt-5 text-[40px] font-semibold leading-[1.02] tracking-[-0.04em] text-[#0e1116] sm:text-[55px] lg:-ml-1 lg:mt-[27px]">
              Sign in to
              <br />
              manage projects.
            </h2>

            <p className="mt-6 text-[16px] font-normal leading-[1.5] text-[#4a515c] sm:text-[18px] lg:mt-[33px]">
              Manage your project links, ratings,
              <br className="hidden sm:inline" /> rounds and review settings.
            </p>

            <Link
              href="/welcome"
              className="relative mt-10 flex h-[58px] w-full items-center justify-center rounded-[10px] border border-[#e4e2db] bg-white px-4 text-[14px] font-semibold text-[#0e1116] transition-colors hover:bg-[#efede7] lg:mt-[55px]"
            >
              <Image
                src="/icons/google.svg"
                alt=""
                width={24}
                height={24}
                unoptimized
                className="absolute left-6 top-1/2 -translate-y-1/2"
              />
              <span>Continue with Google</span>
            </Link>

            <p className="mt-5 text-[13px] font-normal leading-[1.25] text-[#4a515c] lg:mt-[21px]">
              Google-only sign-in. No password to remember.
            </p>

            <div className="mt-7 h-px w-full bg-[#e4e2db] lg:mt-[43px]" />

            <p className="mt-7 text-[13px] font-normal leading-[1.55] text-[#4a515c] lg:mt-[27px]">
              By continuing, you agree to our Terms of Service
              <br className="hidden sm:inline" /> and Privacy Policy.
            </p>
          </div>

          <div className="lg:mt-[100px]">
            <p className="text-[13px] font-normal leading-[1.5] text-[#4a515c]">
              Your Google account is used for sign-in only.
              <br />
              We won&rsquo;t post anything on your behalf.
            </p>
            <p className="mt-5 text-[10px] font-semibold leading-[1.25] text-[#0e1116] lg:mt-[51px]">
              YOU CONTROL YOUR PROJECTS AND RESULTS.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
