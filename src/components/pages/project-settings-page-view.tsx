"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { BrandHeader } from "@/components/shared/brand-header";
import {
  LeftArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import {
  formatRoundLabel,
  updateProjectSettingsInStore,
  useProjectStore,
  useStoredProject,
  type StoredProject,
} from "@/lib/project-store";

function ProjectSettingsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const project = useStoredProject(id);

  return (
    <ProjectSettingsInner
      key={`${project.id}-${project.currentRoundNumber}-${project.publishedRoundNumber}`}
      project={project}
    />
  );
}

function ProjectSettingsInner({ project }: { project: StoredProject }) {
  const store = useProjectStore();
  const initialExcluded = store.excludedEntries[project.id] ?? true;

  const publishedRoundNumber = project.publishedRoundNumber || project.currentRoundNumber;
  const publishedSnapshot =
    project.rounds[publishedRoundNumber] ??
    project.rounds[project.currentRoundNumber];
  const pubTotal = publishedSnapshot?.totalImpressions ?? project.totalImpressions;
  const pubVerified =
    publishedSnapshot?.verifiedImpressions ?? project.verifiedImpressions;

  const [title, setTitle] = useState(project.name);
  const [url, setUrl] = useState(project.url);
  const [projectType, setProjectType] = useState(project.type);
  const [focus, setFocus] = useState(
    project.focusNote || "Check the onboarding flow and mobile layout"
  );
  const [collectImpressions, setCollectImpressions] = useState(
    project.collectImpressions
  );
  const [requireGoogle, setRequireGoogle] = useState(
    project.requireGoogleToSubmit
  );
  const [publishResults, setPublishResults] = useState(
    project.publicProofEnabled
  );
  const [selectedPublishedRound, setSelectedPublishedRound] =
    useState<number>(publishedRoundNumber);
  const [entryExcluded, setEntryExcluded] = useState(initialExcluded);
  const [saved, setSaved] = useState(false);

  const selectedSnapshot =
    project.rounds[selectedPublishedRound] ?? publishedSnapshot;
  const displayRoundTotal = selectedSnapshot?.totalImpressions ?? pubTotal;
  const displayRoundVerified =
    selectedSnapshot?.verifiedImpressions ?? pubVerified;
  const publishedRoundLabel = `${formatRoundLabel(selectedPublishedRound)} · ${displayRoundTotal} total · ${displayRoundVerified} verified`;

  const baseIncluded = Math.max(0, pubTotal);
  const includedCount = entryExcluded ? baseIncluded : baseIncluded + 1;
  const totalSavedEntries = baseIncluded + 1;

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116]">
      <BrandHeader
        showWorkspaceLinks
        mobileRightLabel="WORKSPACE"
        surface="white"
        borderBottom={false}
        fullWidthEdge
      />

      <main className="mx-auto max-w-[1088px] px-6 xl:px-0 pt-[40px] pb-[48px] space-y-6">
        <Link
          href={`/projects/${project.id}/analytics`}
          className="inline-flex items-center gap-2 text-[13px] font-medium leading-[1.45] text-[#4a515c] hover:text-[#0e1116]"
        >
          <LeftArrowGlyph />
          <span>{project.name} / Analytics</span>
        </Link>

        <h1 className="text-[36px] font-semibold leading-[1.1] text-[#0e1116] sm:text-[44px]">
          Project settings
        </h1>
        <p className="text-[15px] font-normal text-[#4a515c]">
          Only for {project.name}. Workspace defaults stay unchanged.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" asChild className="h-[48px]">
            <Link href={`/projects/${project.id}/analytics`}>Analytics</Link>
          </Button>
          <div className="flex h-[48px] items-center justify-center rounded-[10px] border border-[#e4e2db] bg-[#0e1116] text-[14px] font-semibold text-white">
            Project settings
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          <section className="rounded-[14px] bg-white p-6 space-y-5">
            <p className="text-[11px] font-semibold text-[#4a515c]">
              01 / PROJECT DETAILS
            </p>
            <h2 className="text-[22px] font-semibold text-[#0e1116]">
              Keep the link up to date.
            </h2>

            <div className="space-y-2">
              <label
                htmlFor="settings-title"
                className="block text-[13px] font-semibold text-[#0e1116]"
              >
                Project title
              </label>
              <input
                id="settings-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-[8px] border border-[#e4e2db] bg-[#f5f4f0] p-3.5 text-[14px] text-[#0e1116]"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="settings-url"
                className="block text-[13px] font-semibold text-[#0e1116]"
              >
                Project URL
              </label>
              <input
                id="settings-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full rounded-[8px] border border-[#e4e2db] bg-[#f5f4f0] p-3.5 text-[14px] text-[#0e1116]"
              />
            </div>

            <p className="text-[13px] text-[#4a515c]">
              Changing the URL triggers a new reachability check. Your review
              link and past results stay the same.
            </p>

            <div className="space-y-2">
              <label
                htmlFor="settings-type"
                className="block text-[13px] font-semibold text-[#0e1116]"
              >
                Project type
              </label>
              <div className="relative flex w-full items-center rounded-[8px] border border-[#e4e2db] bg-[#f5f4f0] p-3.5 text-[14px] text-[#0e1116]">
                <span>
                  {projectType === "Web App" ? "Web app" : projectType}
                </span>
                <span
                  aria-hidden="true"
                  className="ml-[96px] -mt-1 text-[14px] leading-none text-[#0e1116]"
                >
                  &#8964;
                </span>
                <select
                  id="settings-type"
                  value={projectType}
                  onChange={(e) =>
                    setProjectType(
                      e.target.value as
                        | "Web App"
                        | "Portfolio"
                        | "Landing Page"
                        | "Prototype"
                    )
                  }
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                >
                  <option value={projectType}>
                    {projectType === "Web App" ? "Web app" : projectType}
                  </option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="settings-focus"
                className="block text-[13px] font-semibold text-[#0e1116]"
              >
                Reviewer focus &middot; Optional
              </label>
              <textarea
                id="settings-focus"
                rows={2}
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                className="w-full resize-none rounded-[8px] border border-[#e4e2db] bg-[#f5f4f0] p-3.5 text-[14px] leading-[1.45] text-[#0e1116] min-h-[70px] lg:min-h-[50px] [field-sizing:content]"
              />
            </div>
          </section>

          <section className="rounded-[14px] bg-white p-6 space-y-5">
            <p className="text-[11px] font-semibold text-[#4a515c]">
              02 / COLLECTION &amp; SHARING
            </p>

            <div className="rounded-[10px] bg-[#f5f4f0] p-4 space-y-[10px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[15px] font-semibold text-[#0e1116]">
                  Collect impressions
                </span>
                <div className="flex h-[44px] w-[48px] shrink-0 items-center justify-center">
                  <Switch
                    checked={collectImpressions}
                    onCheckedChange={setCollectImpressions}
                    ariaLabel="Collect impressions"
                  />
                </div>
              </div>
              <p className="text-[13px] text-[#4a515c]">
                Off pauses new submissions. Existing ratings, notes and public
                results are retained.
              </p>
            </div>

            <div className="rounded-[10px] bg-[#f5f4f0] p-4 space-y-[10px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[15px] font-semibold text-[#0e1116]">
                  Require Google to submit
                </span>
                <div className="flex h-[44px] w-[48px] shrink-0 items-center justify-center">
                  <Switch
                    checked={requireGoogle}
                    onCheckedChange={setRequireGoogle}
                    ariaLabel="Require Google to submit"
                  />
                </div>
              </div>
              <p className="text-[13px] text-[#4a515c]">
                Anyone can explore. Only submission is gated. Signed-in
                impressions are marked Verified.
              </p>
            </div>

            <div className="rounded-[10px] bg-[#f5f4f0] p-4 space-y-[10px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[15px] font-semibold text-[#0e1116]">
                  Publish read-only results
                </span>
                <div className="flex h-[44px] w-[48px] shrink-0 items-center justify-center">
                  <Switch
                    checked={publishResults}
                    onCheckedChange={setPublishResults}
                    ariaLabel="Publish read-only results"
                  />
                </div>
              </div>
              <p className="text-[13px] text-[#4a515c]">
                Share the selected round with clients or recruiters. Reviewer
                notes always stay private.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="published-round"
                className="block text-[13px] font-semibold text-[#0e1116]"
              >
                Published round
              </label>
              <div className="relative flex w-full items-center rounded-[8px] border border-[#e4e2db] bg-[#f5f4f0] p-3.5 text-[14px] text-[#0e1116]">
                <span>{publishedRoundLabel}</span>
                <span
                  aria-hidden="true"
                  className="ml-5 -mt-1 text-[14px] leading-none text-[#0e1116]"
                >
                  &#8964;
                </span>
                <select
                  id="published-round"
                  value={selectedPublishedRound}
                  onChange={(e) =>
                    setSelectedPublishedRound(Number(e.target.value))
                  }
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                >
                  <option value={selectedPublishedRound}>
                    {publishedRoundLabel}
                  </option>
                </select>
              </div>
            </div>

            <Button variant="outline" asChild className="h-[48px] w-full">
              <Link
                href={`/proof/${project.slug}`}
                className="inline-flex items-center justify-center gap-2"
              >
                <span>Preview public results</span>
                <UpRightArrowGlyph className="size-[10px]" />
              </Link>
            </Button>

            <p className="text-[13px] text-[#4a515c]">
              Turning publication off hides the public results page, not your
              project or review link.
            </p>
          </section>
        </div>

        <section className="rounded-[14px] bg-white p-6 space-y-5">
          <p className="text-[11px] font-semibold text-[#4a515c]">
            03 / YOUR DATA, YOUR CONTROL
          </p>
          <h2 className="text-[22px] font-semibold text-[#0e1116]">
            Keep an auditable record.
          </h2>
          <p className="text-[14px] text-[#4a515c]">
            Flag suspicious entries in analytics, then choose whether to exclude
            them. Excluded entries remain visible to you, but do not contribute
            to scores or public totals.
          </p>

          <div className="flex flex-col gap-4 rounded-[10px] bg-[#fcefd9] lg:bg-[#e7dffa] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-semibold text-[#0e1116]">
                Suspicious &middot; Entry #043
              </p>
              <p className="mt-1 text-[13px] text-[#4a515c]">
                {entryExcluded
                  ? "Owner flagged · Excluded from stats"
                  : "Included in stats"}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEntryExcluded((prev) => !prev)}
              className="h-[48px] sm:w-[200px]"
            >
              {entryExcluded ? "Include entry again" : "Exclude entry"}
            </Button>
          </div>

          <p className="text-[13px] font-medium text-[#0e1116]">
            {includedCount} included &middot; {entryExcluded ? 1 : 0} excluded
            &middot; {totalSavedEntries} saved entries. Verified: {pubVerified}{" "}
            of the {includedCount} included.
          </p>

          <p className="text-[13px] text-[#4a515c]">
            One current impression per reviewer per round. A redo replaces the
            previous ratings; it does not add a second entry.
          </p>
        </section>

        <section className="rounded-[14px] p-6 space-y-5">
          <p className="text-[15px] font-semibold text-[#0e1116]">
            Changes apply when you save.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              variant="accent"
              onClick={() => {
                updateProjectSettingsInStore(project.id, {
                  name: title,
                  url,
                  type: projectType,
                  focusNote: focus,
                  collectImpressions,
                  requireGoogleToSubmit: requireGoogle,
                  publicProofEnabled: publishResults,
                  publishedRoundNumber: selectedPublishedRound,
                  entryExcluded,
                });
                setSaved(true);
                setTimeout(() => setSaved(false), 2000);
              }}
              className="h-[48px] flex-1"
            >
              {saved ? (
                <>
                  <Check className="size-4" />
                  Project settings saved
                </>
              ) : (
                "Save project settings"
              )}
            </Button>
            <Button variant="outline" asChild className="h-[48px] flex-1">
              <Link href={`/projects/${project.id}/analytics`}>
                Cancel changes
              </Link>
            </Button>
          </div>
          <p className="text-[13px] text-[#4a515c]">
            These settings affect this project only, including future rounds.
          </p>
        </section>
      </main>
    </div>
  );
}

export default function ProjectSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4f0]" />}>
      <ProjectSettingsContent params={params} />
    </Suspense>
  );
}
