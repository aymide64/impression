"use client";

import { Suspense, use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { BrandHeader } from "@/components/shared/brand-header";
import { RightArrowGlyph } from "@/components/shared/glyphs";
import {
  updateProjectSettingsInStore,
  useStoredProject,
} from "@/lib/project-store";

const SHARE_CHANNELS = [
  { label: "WhatsApp", icon: "/icons/whatsapp.svg" },
  { label: "LinkedIn", icon: "/icons/linkedin.svg" },
  { label: "Discord", icon: "/icons/discord.svg" },
  { label: "Email", icon: "/icons/gmail.svg" },
];

function ProjectReadyContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const project = useStoredProject(id);
  const [copied, setCopied] = useState(false);

  const reviewLink = `impression.app/p/${project.slug}`;

  const getShareUrl = () =>
    `${typeof window !== "undefined" ? window.location.origin : ""}/review/${project.slug}/bridge`;

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(getShareUrl()).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleShareChannel = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(getShareUrl()).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader borderBottom={false} />

      <main className="mx-auto max-w-[820px] px-6 pb-16 pt-4 sm:px-0 sm:pt-[42px]">
        <div className="rounded-[20px] bg-white p-6 sm:px-8 sm:pt-[42px] sm:pb-[55px]">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-[30px] font-semibold leading-[1.2] text-[#0e1116] sm:text-[38px] sm:leading-[1.35]">
              Your review link
              <br />
              is ready to share.
            </h1>

            <div className="flex size-[54px] shrink-0 items-center justify-center rounded-full bg-[#d8f36a] text-[#0e1116] sm:mt-[24px]">
              <Check className="size-7 stroke-[2.25]" />
            </div>
          </div>

          <p className="mt-5 text-[14px] font-normal leading-[1.35] text-[#4a515c] sm:mt-[39px]">
            Share your project. Reviewers explore first; sign-in only gates
            submission.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:mt-[29px] sm:flex-row sm:items-center sm:gap-[14px]">
            <Link
              href={`/review/${project.slug}/bridge`}
              className="flex h-[52px] flex-1 items-center rounded-[10px] bg-[#f5f4f0] px-4 text-[14px] font-medium text-[#0e1116] transition-colors hover:bg-[#efede7]"
            >
              {reviewLink}
            </Link>
            <Button
              type="button"
              variant="accent"
              onClick={handleCopy}
              className="h-[46px] sm:w-[194px]"
            >
              {copied ? (
                <>
                  <Check className="size-4" />
                  Link copied
                </>
              ) : (
                "Copy link"
              )}
            </Button>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:mt-[12px] sm:flex-row sm:items-center">
            <p className="w-[106px] shrink-0 text-[10px] font-semibold leading-[1.35] text-[#4a515c]">
              SHARE TO
            </p>
            <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-[14px]">
              {SHARE_CHANNELS.map((channel) => (
                <Button
                  key={channel.label}
                  type="button"
                  variant="outline"
                  onClick={handleShareChannel}
                  className="h-[46px] gap-2 px-3"
                >
                  <Image
                    src={channel.icon}
                    alt=""
                    width={22}
                    height={22}
                    unoptimized
                  />
                  <span>{channel.label}</span>
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-7 space-y-5 sm:mt-[31px] sm:space-y-[22px]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13px] font-semibold leading-[1.35] text-[#0e1116]">
                  Require Google sign-in to submit
                </p>
                <p className="mt-0.5 text-[11px] font-normal leading-[1.35] text-[#4a515c]">
                  Signed-in reviews are verified. Reviewers return to this
                  project.
                </p>
              </div>
              <Switch
                checked={project.requireGoogleToSubmit}
                onCheckedChange={(checked) =>
                  updateProjectSettingsInStore(project.id, {
                    requireGoogleToSubmit: checked,
                  })
                }
                ariaLabel="Require Google sign-in to submit"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13px] font-semibold leading-[1.35] text-[#0e1116]">
                  Public read-only proof card
                </p>
                <p className="mt-0.5 text-[11px] font-normal leading-[1.35] text-[#4a515c]">
                  Share scores with total and verified counts
                </p>
              </div>
              <Switch
                checked={project.publicProofEnabled}
                onCheckedChange={(checked) =>
                  updateProjectSettingsInStore(project.id, {
                    publicProofEnabled: checked,
                  })
                }
                ariaLabel="Public read-only proof card"
              />
            </div>
          </div>

          <p className="mt-6 text-[11px] font-normal leading-[1.35] text-[#4a515c] sm:mt-[22px]">
            Live embed first. If a site blocks embedding, viewers get a guided
            bridge page.
          </p>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:mt-[32px] sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" asChild className="h-[43px] sm:w-[170px]">
            <Link href="/projects/new">Add another</Link>
          </Button>
          <Button variant="accent" asChild className="h-[43px] sm:w-[220px]">
            <Link
              href={`/projects/${project.id}/analytics`}
              className="inline-flex items-center gap-2"
            >
              <span>Go to analytics</span>
              <RightArrowGlyph />
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}

export default function ProjectReadyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ProjectReadyContent params={params} />
    </Suspense>
  );
}
