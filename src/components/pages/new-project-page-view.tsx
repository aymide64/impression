"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import {
  CheckGlyph,
  LeftArrowGlyph,
  RightArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import { createNewProject } from "@/lib/project-store";
import { cn } from "@/lib/utils";
import type { UrlCheckResult } from "@/app/api/check-url/route";

const PROJECT_TYPES = [
  "Landing Page",
  "Web App",
  "Portfolio",
  "Prototype",
] as const;

function parseHttpUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.hostname.includes(".")
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function NewProjectPageView({
  initialUnreachable = false,
}: {
  initialUnreachable?: boolean;
}) {
  const router = useRouter();
  const [url, setUrl] = useState(
    initialUnreachable ? "https://lumen-bank.vercel.app" : ""
  );
  const [title, setTitle] = useState("");
  const [focus, setFocus] = useState("");
  const [projectType, setProjectType] =
    useState<(typeof PROJECT_TYPES)[number]>("Web App");
  const [unreachable, setUnreachable] = useState(initialUnreachable);
  const [urlCheck, setUrlCheck] = useState<{
    checkedUrl: string;
    loading: boolean;
    result: UrlCheckResult | null;
  }>({
    checkedUrl: "",
    loading: false,
    result: null,
  });

  const trimmedUrl = url.trim();
  const isUrlValid = parseHttpUrl(trimmedUrl) !== null;

  useEffect(() => {
    if (!trimmedUrl) {
      return;
    }

    const parsed = parseHttpUrl(trimmedUrl);
    if (!parsed) {
      const invalidTimer = setTimeout(() => {
        setUrlCheck({
          checkedUrl: trimmedUrl,
          loading: false,
          result: {
            reachable: false,
            embedsInline: false,
            previewFound: false,
          },
        });
      }, 450);
      return () => clearTimeout(invalidTimer);
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setUrlCheck({
        checkedUrl: trimmedUrl,
        loading: true,
        result: null,
      });

      try {
        const res = await fetch("/api/check-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: parsed.toString() }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Check failed");
        const data = (await res.json()) as UrlCheckResult;
        if (!controller.signal.aborted) {
          setUrlCheck({
            checkedUrl: trimmedUrl,
            loading: false,
            result: data,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setUrlCheck({
            checkedUrl: trimmedUrl,
            loading: false,
            result: {
              reachable: false,
              embedsInline: false,
              previewFound: false,
            },
          });
        }
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedUrl]);

  const runLiveUrlCheck = async (targetUrl: string): Promise<UrlCheckResult> => {
    const parsed = parseHttpUrl(targetUrl);
    if (!parsed) {
      return {
        reachable: false,
        embedsInline: false,
        previewFound: false,
      };
    }

    try {
      const res = await fetch("/api/check-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: parsed.toString() }),
      });
      if (!res.ok) throw new Error("Check failed");
      return (await res.json()) as UrlCheckResult;
    } catch {
      return {
        reachable: false,
        embedsInline: false,
        previewFound: false,
      };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isUrlValid || url.includes("broken") || url.includes("unreachable")) {
      setUnreachable(true);
      return;
    }

    const latestResult =
      urlCheck.checkedUrl === trimmedUrl && urlCheck.result
        ? urlCheck.result
        : await runLiveUrlCheck(trimmedUrl);

    setUrlCheck({
      checkedUrl: trimmedUrl,
      loading: false,
      result: latestResult,
    });

    if (!latestResult.reachable) {
      setUnreachable(true);
      return;
    }

    const created = createNewProject({
      url: trimmedUrl,
      title,
      focus,
      type: projectType,
      previewColor: latestResult.themeColor,
      previewTitle: latestResult.siteTitle,
      previewDescription: latestResult.metaDescription,
    });
    router.push(`/projects/${created.id}/ready`);
  };

  if (unreachable) {
    return (
      <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
        <BrandHeader rightLabel="PROJECT SETUP" fullWidthEdge />

        <main className="mx-auto max-w-[680px] px-6 py-10 sm:px-0 lg:pt-[56px] lg:pb-[64px]">
          <button
            type="button"
            onClick={() => {
              if (initialUnreachable) {
                router.push("/projects/new");
              } else {
                setUnreachable(false);
              }
            }}
            className="inline-flex items-center gap-2 text-[13px] font-medium leading-[1.45] text-[#4a515c] hover:text-[#0e1116] cursor-pointer"
          >
            <LeftArrowGlyph />
            <span>Back to project setup</span>
          </button>

          <div className="mt-6 rounded-[8px] bg-[#fbe7e2] p-3">
            <p className="text-[11px] font-semibold leading-[1.45] text-[#be3a22]">
              LINK CHECK FAILED
            </p>
          </div>

          <h1 className="mt-6 text-[36px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[46px]">
            Let&rsquo;s get your
            <br />
            project reachable.
          </h1>

          <p className="mt-5 text-[15px] font-normal leading-[1.45] text-[#4a515c] sm:text-[16px]">
            I couldn&rsquo;t reach this link. Your project title, focus and
            other details are still saved here.
          </p>

          <div className="mt-6 rounded-[16px] bg-white p-6 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="recovery-url"
                className="block text-[13px] font-semibold text-[#0e1116]"
              >
                Project URL
              </label>
              <input
                id="recovery-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full rounded-[8px] border border-[#be3a22] bg-[#f5f4f0] p-3.5 text-[14px] text-[#0e1116] focus:outline-none"
              />
            </div>

            <p className="text-[13px] font-medium leading-[1.45] text-[#be3a22]">
              Connection failed. Check the address or try again in a moment.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="accent"
                onClick={async () => {
                  if (
                    isUrlValid &&
                    !url.includes("broken") &&
                    !url.includes("unreachable")
                  ) {
                    const checked = await runLiveUrlCheck(trimmedUrl);
                    setUrlCheck({
                      checkedUrl: trimmedUrl,
                      loading: false,
                      result: checked,
                    });
                    if (!checked.reachable) {
                      return;
                    }
                    setUnreachable(false);
                    const created = createNewProject({
                      url: trimmedUrl,
                      title,
                      focus,
                      type: projectType,
                      previewColor: checked.themeColor,
                      previewTitle: checked.siteTitle,
                      previewDescription: checked.metaDescription,
                    });
                    router.push(`/projects/${created.id}/ready`);
                  }
                }}
                className="h-[48px] flex-1"
              >
                Check link again
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (initialUnreachable) {
                    router.push("/projects/new");
                  } else {
                    setUnreachable(false);
                  }
                }}
                className="h-[48px] flex-1"
              >
                Edit project details
              </Button>
            </div>
          </div>

          <div className="mt-6 rounded-[16px] bg-white p-6 space-y-4">
            <h2 className="text-[18px] font-semibold leading-[1.45] text-[#0e1116]">
              Before you try again
            </h2>
            <ol className="space-y-1.5 text-[14px] font-normal leading-[1.45] text-[#4a515c]">
              <li>01&nbsp;&nbsp;Check for a typo in the address.</li>
              <li>02&nbsp;&nbsp;Make sure the deployment is live.</li>
              <li>03&nbsp;&nbsp;Remove a login or password requirement.</li>
            </ol>
          </div>

          <p className="mt-6 text-[13px] font-normal leading-[1.45] text-[#4a515c]">
            Can&rsquo;t embed, but still reachable? Reviewers can open the
            project in a new tab. A broken link needs fixing first.
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader borderBottom={false} />

      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 pb-16 pt-4 sm:px-10 lg:min-h-[calc(100vh-104px)] lg:grid-cols-[1fr_510px] lg:items-center lg:gap-16 lg:pl-16 lg:pr-[73px]">
        <div className="flex flex-col lg:min-h-[675px] lg:pt-[80px] lg:pb-[32px]">
          <div>
            <p className="text-[11px] font-semibold leading-[1.35] text-[#4a515c]">
              01 / ADD PROJECT
            </p>
            <h1 className="mt-5 text-[38px] font-semibold leading-[1.15] text-[#0e1116] sm:text-[55px] lg:mt-[27px] lg:leading-[1.35]">
              Add a live project.
            </h1>
            <p className="mt-5 text-[16px] font-normal leading-[1.35] text-[#4a515c] sm:text-[18px] lg:mt-[33px]">
              One review link. Five project ratings.
              <br />
              Clear counts and round comparisons.
            </p>
          </div>

          <div className="mt-12 flex items-center gap-6 sm:justify-start sm:gap-16 lg:mt-auto lg:gap-[84px] lg:pl-1">
            <div className="sm:w-[330px]">
              <p className="text-[11px] font-semibold leading-[1.35] text-[#4a515c]">
                YOUR NEXT STEP
              </p>
              <p className="mt-2.5 text-[14px] font-normal leading-[1.35] text-[#0e1116] lg:mt-[14px]">
                Share the link with your reviewers.
                <br />
                They rate five areas and can add a note.
              </p>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:inline-flex items-center justify-center text-[#0e1116] lg:-mt-2"
            >
              <UpRightArrowGlyph className="size-[52px] lg:size-[58px]" />
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[16px] bg-white px-6 pb-6 pt-8 sm:px-6 sm:pt-10 sm:pb-7"
        >
          <h2 className="text-[25px] font-semibold leading-[1.35] text-[#0e1116]">
            New project
          </h2>
          <p className="mt-1.5 text-[13px] font-normal leading-[1.35] text-[#4a515c]">
            Paste a live link. We&rsquo;ll check the rest.
          </p>

          <div className="mt-7 space-y-6">
            <div>
              <label
                htmlFor="project-url"
                className="block text-[12px] font-semibold leading-[1.35] text-[#0e1116]"
              >
                Project URL
              </label>
              <input
                id="project-url"
                type="text"
                value={url}
                placeholder="Your Project URL"
                onChange={(e) => setUrl(e.target.value)}
                className="mt-2 h-[50px] w-full rounded-[9px] bg-[#f5f4f0] px-4 text-[14px] text-[#0e1116] placeholder:text-[#4a515c]/60 focus:outline-none focus:ring-2 focus:ring-[#0e1116]/30"
              />
              {trimmedUrl.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {urlCheck.checkedUrl === trimmedUrl && urlCheck.loading ? (
                    <span className="text-[12px] font-medium text-[#4a515c]">
                      Checking link...
                    </span>
                  ) : urlCheck.checkedUrl === trimmedUrl && urlCheck.result ? (
                    [
                      {
                        label: "Reachable",
                        met: urlCheck.result.reachable,
                      },
                      {
                        label: "Embeds inline",
                        met: urlCheck.result.embedsInline,
                      },
                      {
                        label: "Preview found",
                        met: urlCheck.result.previewFound,
                      },
                    ].map((badge) => (
                      <span
                        key={badge.label}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-[12px] px-2.5 py-1 text-[12px] font-medium leading-[1.35]",
                          badge.met
                            ? "bg-[#dff3ea] text-[#0f7b55]"
                            : "bg-[#fbe7e2] text-[#be3a22]"
                        )}
                      >
                        {badge.met ? (
                          <CheckGlyph className="size-[10px]" />
                        ) : (
                          <X className="size-[11px] stroke-[2]" />
                        )}
                        <span>{badge.label}</span>
                      </span>
                    ))
                  ) : null}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="project-title"
                className="block text-[12px] font-semibold leading-[1.35] text-[#0e1116]"
              >
                Project title
              </label>
              <input
                id="project-title"
                type="text"
                required
                value={title}
                placeholder="Your Project Title"
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 h-[50px] w-full rounded-[9px] bg-[#f5f4f0] px-4 text-[14px] text-[#0e1116] placeholder:text-[#4a515c]/60 focus:outline-none focus:ring-2 focus:ring-[#0e1116]/30"
              />
            </div>

            <div>
              <label
                htmlFor="project-focus"
                className="block text-[12px] font-semibold leading-[1.35] text-[#0e1116]"
              >
                What should viewers focus on?&nbsp;&nbsp;&middot;&nbsp;&nbsp;Optional
              </label>
              <input
                id="project-focus"
                type="text"
                value={focus}
                placeholder="e.g. check out the onboarding flow and mobile layout"
                onChange={(e) => setFocus(e.target.value)}
                className="mt-2 h-[50px] w-full rounded-[9px] bg-[#f5f4f0] px-4 text-[14px] text-[#0e1116] placeholder:text-[#4a515c]/60 focus:outline-none focus:ring-2 focus:ring-[#0e1116]/30"
              />
            </div>

            <div>
              <p className="text-[12px] font-semibold leading-[1.35] text-[#0e1116]">
                Project type
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PROJECT_TYPES.map((type) => {
                  const active = projectType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setProjectType(type)}
                      className={cn(
                        "h-[34px] rounded-[8px] px-2.5 text-left text-[11px] leading-[1.35] text-[#0e1116] transition-colors cursor-pointer",
                        active
                          ? "bg-[#e7dffa] font-semibold"
                          : "bg-[#f5f4f0] font-normal hover:bg-[#efede7]"
                      )}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-9 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="outline" asChild className="h-[46px] sm:w-[112px]">
              <Link href="/projects">Cancel</Link>
            </Button>
            <Button
              type="submit"
              variant="accent"
              className="h-[46px] gap-2 sm:w-[225px]"
            >
              <span>Generate link</span>
              <RightArrowGlyph />
            </Button>
          </div>

          <p className="mt-5 text-center text-[10px] font-normal leading-[1.35] text-[#4a515c]">
            Your project remains yours. No code changes needed.
          </p>
        </form>
      </main>
    </div>
  );
}

export default function NewProjectPage() {
  return <NewProjectPageView />;
}
