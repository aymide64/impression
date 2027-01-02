"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandHeader } from "@/components/shared/brand-header";
import {
  RightArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import { formatRoundLabel, useStoredProject } from "@/lib/project-store";

const FALLBACK_COLORS = ["#067b58", "#2563eb", "#5b3cc4", "#0f766e"];

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  const normalized =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => `${c}${c}`)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function mixWithWhite(rgb: [number, number, number], weight: number): string {
  const r = Math.round(255 * (1 - weight) + rgb[0] * weight);
  const g = Math.round(255 * (1 - weight) + rgb[1] * weight);
  const b = Math.round(255 * (1 - weight) + rgb[2] * weight);
  return `rgb(${r}, ${g}, ${b})`;
}

function getReadableAccent(rgb: [number, number, number]): string {
  const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  if (luminance <= 0.45) {
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  }
  const factor = 0.45 / luminance;
  return `rgb(${Math.round(rgb[0] * factor)}, ${Math.round(rgb[1] * factor)}, ${Math.round(rgb[2] * factor)})`;
}

function resolveProjectPreviewTheme(seed: string, preferredHex?: string) {
  let fallbackIndex = 0;
  for (let i = 0; i < seed.length; i += 1) {
    fallbackIndex = (fallbackIndex + seed.charCodeAt(i)) % FALLBACK_COLORS.length;
  }
  const baseHex = preferredHex ?? FALLBACK_COLORS[fallbackIndex];
  const rgb = parseHexRgb(baseHex) ?? [6, 123, 88];
  return {
    cardBg: mixWithWhite(rgb, 0.13),
    accentText: getReadableAccent(rgb),
    dotColor: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`,
  };
}

function ReviewBridgeContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const project = useStoredProject(slug);
  const previewTheme = resolveProjectPreviewTheme(
    project.domain || project.slug,
    project.previewColor
  );
  const brandLabel = project.previewSiteName || project.domain;
  const headline = project.previewTitle || project.name;

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader
        rightLabel="Explore the project, then rate it."
        borderBottom={false}
      />

      <main className="mx-auto max-w-[1040px] px-6 pb-16 pt-4 sm:pt-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-[24px] bg-white lg:grid-cols-[460px_1fr]">
          <div
            className="flex flex-col justify-between gap-10 rounded-[24px] p-8 sm:p-9"
            style={{ backgroundColor: previewTheme.cardBg }}
          >
            <div>
              <p
                className="text-[24px] font-bold leading-[1.35] sm:text-[28px]"
                style={{ color: previewTheme.accentText }}
              >
                {brandLabel}
              </p>
              <h2 className="mt-8 text-[32px] font-semibold leading-[1.18] text-[#0e1116] sm:mt-[44px] sm:text-[40px]">
                {headline}
              </h2>
              {project.previewDescription && (
                <p
                  className="mt-5 text-[16px] font-normal leading-[1.45] sm:mt-6 sm:text-[17px]"
                  style={{ color: previewTheme.accentText }}
                >
                  {project.previewDescription}
                </p>
              )}
            </div>

            <div className="inline-flex items-center gap-2.5 self-start rounded-[12px] bg-white/85 px-4 py-2.5 text-[13px] font-medium text-[#0e1116]">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: previewTheme.dotColor }}
              />
              <span className="truncate">{project.domain}</span>
            </div>
          </div>

          <div className="flex flex-col p-7 sm:p-10">
            <div>
              <p className="text-[11px] font-semibold leading-[1.35] text-[#4a515c]">
                01 / EXPLORE
              </p>
              <h1 className="mt-3 max-w-[340px] text-[28px] font-semibold leading-[1.18] text-[#0e1116] sm:text-[34px]">
                {project.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-[28px] items-center rounded-[14px] bg-[#f5f4f0] px-3 text-[11px] font-medium text-[#0e1116]">
                  {project.type}
                </span>
                <span className="inline-flex h-[28px] items-center rounded-[14px] bg-[#f5f4f0] px-3 text-[11px] font-medium text-[#0e1116]">
                  {formatRoundLabel(project.currentRoundNumber)}
                </span>
              </div>

              <p className="mt-4 text-[13px] font-normal text-[#4a515c]">
                {project.domain}
              </p>

              <div className="mt-5 rounded-[12px] bg-[#e7dffa] px-4 py-3 text-[#0e1116]">
                <p className="text-[9px] font-semibold leading-[1.35]">
                  THE CREATOR ASKS
                </p>
                <p className="mt-1 text-[13px] font-normal leading-[1.35]">
                  {project.focusNote}
                </p>
              </div>

              <p className="mt-5 max-w-[390px] text-[14px] font-normal leading-[1.4] text-[#4a515c]">
                This project opens in a new tab. Explore it, then return here to
                leave your impression.
              </p>
            </div>

            <div className="mt-6 space-y-3 sm:mt-[28px]">
              <Button variant="accent" asChild className="h-[46px] w-full">
                <Link
                  href={`/review/${project.slug}`}
                  className="inline-flex items-center justify-center gap-2"
                >
                  <span>Open project</span>
                  <UpRightArrowGlyph />
                </Link>
              </Button>
              <Button variant="outline" asChild className="h-[46px] w-full">
                <Link href={`/review/${project.slug}`}>
                  I&rsquo;ve explored it &middot; Leave impression
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <p className="mt-8 flex flex-wrap items-center justify-center gap-3 text-center text-[13px] font-medium leading-[1.35] text-[#0e1116]">
          <span>1&nbsp;&nbsp;Explore the project</span>
          <RightArrowGlyph />
          <span>2&nbsp;&nbsp;Return here</span>
          <RightArrowGlyph />
          <span>3&nbsp;&nbsp;Submit five ratings</span>
        </p>

        <p className="mt-3 text-center text-[12px] font-normal leading-[1.35] text-[#4a515c]">
          Sign in at submission if required. Reviewing again updates this
          round&rsquo;s entry.
        </p>
      </main>
    </div>
  );
}

export default function ReviewBridgePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ReviewBridgeContent params={params} />
    </Suspense>
  );
}
