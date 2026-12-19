"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { WorkspaceShell } from "@/components/shared/workspace-shell";
import {
  CheckGlyph,
  RightArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import { PROJECTS } from "@/lib/mock-data";

export default function SettingsPage() {
  const [workspaceName, setWorkspaceName] = useState("Personal workspace");
  const [requireSignIn, setRequireSignIn] = useState(false);
  const [publicProofDefault, setPublicProofDefault] = useState(false);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [newImpressionAlerts, setNewImpressionAlerts] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleExport = () => {
    const payload = JSON.stringify(
      { workspaceName, exportedAt: new Date().toISOString(), projects: PROJECTS },
      null,
      2
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "impression-workspace-export.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <WorkspaceShell activeNav="settings">
      <div className="mx-auto max-w-[1216px] px-6 py-4 sm:px-10 lg:px-8 lg:pt-8 lg:pb-0 xl:pl-[48px] xl:pr-[56px]">
        <p className="text-[10px] font-semibold leading-[1.35] text-[#4a515c] lg:text-[11px] lg:font-medium">
          <span className="lg:hidden">YOUR SPACE, YOUR RULES</span>
          <span className="hidden lg:inline">WORKSPACE / SETTINGS</span>
        </p>

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between lg:mt-[32px]">
          <div>
            <h1 className="text-[36px] font-semibold leading-[1.15] text-[#0e1116] lg:text-[44px]">
              <span className="lg:hidden">Settings</span>
              <span className="hidden lg:inline">
                Your account and defaults.
              </span>
            </h1>
            <p className="mt-2 text-[13px] font-normal leading-[1.35] text-[#4a515c] lg:mt-[18px] lg:text-[14px]">
              <span className="lg:hidden">Your account and review defaults.</span>
              <span className="hidden lg:inline">
                Your account, your preferences, your data.
              </span>
            </p>
          </div>

          <Button
            type="button"
            variant="accent"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            }}
            className="hidden lg:inline-flex h-[44px] w-[180px] lg:mt-1"
          >
            {saved ? (
              <>
                <Check className="size-4" />
                Saved
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </div>

        <div className="mt-6 space-y-5 lg:mt-[34px]">
          <section className="rounded-[16px] bg-white p-5 sm:p-6">
            <h2 className="text-[20px] font-semibold leading-[1.35] text-[#0e1116] lg:text-[18px]">
              Account
            </h2>

            <div className="mt-4 flex items-center gap-4 border-b border-[#e4e2db] pb-5 lg:hidden">
              <div className="flex size-10 items-center justify-center rounded-full bg-[#f5f4f0]">
                <Image
                  src="/icons/google.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-[#0e1116]">
                  Google connected
                </p>
                <p className="text-[10px] font-normal text-[#4a515c]">
                  Signed in securely with Google
                </p>
              </div>
            </div>

            <Link
              href="/auth"
              className="mt-4 flex items-center justify-between text-[12px] font-medium text-[#0e1116] lg:hidden"
            >
              <span>Sign out</span>
              <RightArrowGlyph className="size-[16px]" />
            </Link>

            <div className="hidden lg:block mt-5 space-y-6">
              <div>
                <label
                  htmlFor="workspace-name"
                  className="block text-[13px] font-semibold leading-[1.35] text-[#0e1116]"
                >
                  Personal workspace
                </label>
                <input
                  id="workspace-name"
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="mt-2.5 h-[48px] w-full rounded-[8px] bg-[#f5f4f0] px-4 text-[14px] text-[#0e1116] focus:outline-none focus:ring-2 focus:ring-[#0e1116]/30"
                />
                <p className="mt-2.5 text-[11px] font-normal leading-[1.35] text-[#4a515c]">
                  Workspace names appear only in your dashboard.
                </p>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-semibold leading-[1.35] text-[#0e1116]">
                    Google account
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-2 text-[14px] font-medium leading-[1.35] text-[#0f7b55]">
                    <CheckGlyph />
                    <span>Connected &middot; Google-only sign-in</span>
                  </p>
                </div>
                <Button variant="outline" asChild className="h-[44px] w-[274px]">
                  <Link
                    href="/auth"
                    className="inline-flex items-center justify-center gap-2"
                  >
                    <span>Manage Google account</span>
                    <UpRightArrowGlyph />
                  </Link>
                </Button>
              </div>
            </div>
          </section>

          <section className="rounded-[16px] bg-white p-5 sm:p-6">
            <h2 className="text-[20px] font-semibold leading-[1.35] text-[#0e1116] lg:text-[18px]">
              <span className="lg:hidden">Review preferences</span>
              <span className="hidden lg:inline">Review defaults</span>
            </h2>
            <p className="mt-1 text-[10px] font-normal leading-[1.35] text-[#4a515c] lg:hidden">
              Defaults for new projects. Change per project.
            </p>

            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium leading-[1.35] text-[#0e1116] lg:text-[14px]">
                    <span className="lg:hidden">Require sign-in to submit</span>
                    <span className="hidden lg:inline">
                      Require Google sign-in to submit
                    </span>
                  </p>
                  <p className="mt-1 text-[10px] font-normal leading-[1.35] text-[#4a515c] lg:text-[12px]">
                    <span className="lg:hidden">
                      Browsing stays open. Sign-in gates submission.
                    </span>
                    <span className="hidden lg:inline">
                      Off by default. Sign-in gates submission only and marks
                      the review verified.
                    </span>
                  </p>
                </div>
                <Switch
                  checked={requireSignIn}
                  onCheckedChange={setRequireSignIn}
                  ariaLabel="Require Google sign-in to submit"
                />
              </div>

              <div className="h-px w-full bg-[#e4e2db]" />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium leading-[1.35] text-[#0e1116] lg:text-[14px]">
                    <span className="lg:hidden">Public proof card</span>
                    <span className="hidden lg:inline">
                      Public proof card for new projects
                    </span>
                  </p>
                  <p className="mt-1 text-[10px] font-normal leading-[1.35] text-[#4a515c] lg:text-[12px]">
                    <span className="lg:hidden">
                      Share scores and review counts.
                    </span>
                    <span className="hidden lg:inline">
                      Off until you choose to publish. Change this for each
                      project.
                    </span>
                  </p>
                </div>
                <Switch
                  checked={publicProofDefault}
                  onCheckedChange={setPublicProofDefault}
                  ariaLabel="Public proof card for new projects"
                />
              </div>

              {!requireSignIn && (
                <div className="lg:hidden">
                  <span className="inline-flex h-[25px] w-[260px] items-center rounded-[12px] bg-[#e7dffa] px-2.5 text-[10px] font-semibold text-[#0e1116]">
                    Sign-in optional by default
                  </span>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-[16px] bg-white p-5 sm:p-6">
            <h2 className="text-[20px] font-semibold leading-[1.35] text-[#0e1116] lg:text-[18px]">
              <span className="lg:hidden">Notifications</span>
              <span className="hidden lg:inline">Stay in the loop</span>
            </h2>

            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium leading-[1.35] text-[#0e1116] lg:text-[14px]">
                    <span className="lg:hidden">Weekly feedback digest</span>
                    <span className="hidden lg:inline">
                      Weekly impression digest
                    </span>
                  </p>
                  <p className="mt-1 text-[10px] font-normal leading-[1.35] text-[#4a515c] lg:text-[12px]">
                    <span className="lg:hidden">
                      A summary of new ratings and notes.
                    </span>
                    <span className="hidden lg:inline">
                      A summary of new feedback, sent to your Google account
                      email.
                    </span>
                  </p>
                </div>
                <Switch
                  checked={weeklyDigest}
                  onCheckedChange={setWeeklyDigest}
                  ariaLabel="Weekly feedback digest"
                />
              </div>

              <div className="h-px w-full bg-[#e4e2db] lg:hidden" />

              <div className="flex items-center justify-between gap-4 lg:hidden">
                <div>
                  <p className="text-[13px] font-medium leading-[1.35] text-[#0e1116]">
                    New impression alerts
                  </p>
                  <p className="mt-1 text-[10px] font-normal leading-[1.35] text-[#4a515c]">
                    Email when an impression is submitted.
                  </p>
                </div>
                <Switch
                  checked={newImpressionAlerts}
                  onCheckedChange={setNewImpressionAlerts}
                  ariaLabel="New impression alerts"
                />
              </div>

              <p className="hidden lg:block text-[11px] font-normal leading-[1.35] text-[#4a515c]">
                No new impressions? No digest. Change this preference at any
                time.
              </p>
            </div>
          </section>

          <section className="rounded-[16px] bg-white p-5 sm:p-6">
            <h2 className="text-[20px] font-semibold leading-[1.35] text-[#0e1116] lg:text-[18px]">
              <span className="lg:hidden">Your data</span>
              <span className="hidden lg:inline">Your data stays yours</span>
            </h2>

            <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-[11px] font-normal leading-[1.35] text-[#4a515c] lg:text-[12px]">
                <span className="lg:hidden">
                  You own your projects and feedback.
                </span>
                <span className="hidden lg:inline">
                  Download a copy of your project ratings and notes.
                </span>
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleExport}
                className="h-[44px] w-full lg:w-[226px]"
              >
                <span className="lg:hidden">Export project data</span>
                <span className="hidden lg:inline">Export data</span>
              </Button>
            </div>

            <div className="mt-5 flex flex-col gap-4 border-t border-[#e4e2db] pt-5 lg:mt-4 lg:border-t-0 lg:pt-0 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <button
                  type="button"
                  onClick={() => setConfirmDelete((prev) => !prev)}
                  className="text-[13px] font-semibold leading-[1.35] text-[#be3a22] hover:underline cursor-pointer"
                >
                  {confirmDelete ? "Confirm account deletion?" : "Delete account"}
                </button>
                <p className="mt-1 text-[10px] font-normal leading-[1.35] text-[#4a515c] lg:text-[11px]">
                  <span className="lg:hidden">
                    Permanently removes your projects and data.
                  </span>
                  <span className="hidden lg:inline">
                    Permanently removes all projects and feedback. This cannot
                    be undone.
                  </span>
                </p>
              </div>
              <Button
                variant="outline"
                asChild
                className="hidden lg:inline-flex h-[44px] w-[226px]"
              >
                <Link href="/auth">Sign out</Link>
              </Button>
            </div>
          </section>

          <Button
            type="button"
            variant="accent"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            }}
            className="lg:hidden h-[46px] w-full"
          >
            {saved ? (
              <>
                <Check className="size-4" />
                Preferences saved
              </>
            ) : (
              "Save preferences"
            )}
          </Button>

          <p className="hidden lg:block pt-1 text-[11px] font-normal leading-[1.35] text-[#4a515c]">
            Changes apply to new projects. Existing project settings stay the
            same.
          </p>
        </div>
      </div>
    </WorkspaceShell>
  );
}
