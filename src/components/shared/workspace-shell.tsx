"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  LayoutGrid,
  Settings,
  User,
} from "lucide-react";
import {
  RightArrowGlyph,
  UpRightArrowGlyph,
} from "@/components/shared/glyphs";
import { ImpressionLogo } from "@/components/shared/impression-logo";
import { cn } from "@/lib/utils";

interface WorkspaceShellProps {
  activeNav?: "projects" | "insights" | "settings";
  children: React.ReactNode;
  mobileHeader?: React.ReactNode;
}

function SidebarProjectsGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      className="size-[11px] shrink-0"
    >
      <rect
        x="0.75"
        y="0.75"
        width="10.5"
        height="10.5"
        rx="0.9"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <path
        d="M3.45 1V11M6 1V11M8.55 1V11M1 3.45H11M1 6H11M1 8.55H11"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

function SidebarUpRightArrow({ className }: { className?: string }) {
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
        strokeWidth="1.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M1.8 10.2L9.8 2.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="butt"
      />
    </svg>
  );
}

function SidebarSettingsGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="size-[16px] shrink-0"
    >
      <defs>
        <linearGradient
          id="settings-gear-outer"
          x1="8"
          y1="0.5"
          x2="8"
          y2="15.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#d5dbe3" />
          <stop offset="45%" stopColor="#9aa3af" />
          <stop offset="100%" stopColor="#5e6672" />
        </linearGradient>
        <linearGradient
          id="settings-gear-well"
          x1="8"
          y1="3.4"
          x2="8"
          y2="12.6"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#69717d" />
          <stop offset="55%" stopColor="#89929e" />
          <stop offset="100%" stopColor="#b8c0cb" />
        </linearGradient>
        <linearGradient
          id="settings-gear-hub"
          x1="8"
          y1="4.8"
          x2="8"
          y2="11.2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#eef2f6" />
          <stop offset="50%" stopColor="#b4bcc8" />
          <stop offset="100%" stopColor="#77808c" />
        </linearGradient>
      </defs>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 6.81 2.17 L 7.01 0.51 L 8.99 0.51 L 9.19 2.17 L 10.47 2.59 L 11.6 1.36 L 13.2 2.52 L 12.39 3.98 L 13.18 5.07 L 14.81 4.75 L 15.42 6.62 L 13.91 7.33 L 13.91 8.67 L 15.42 9.38 L 14.81 11.25 L 13.18 10.93 L 12.39 12.02 L 13.2 13.48 L 11.6 14.64 L 10.47 13.41 L 9.19 13.83 L 8.99 15.49 L 7.01 15.49 L 6.81 13.83 L 5.53 13.41 L 4.4 14.64 L 2.8 13.48 L 3.61 12.02 L 2.82 10.93 L 1.19 11.25 L 0.58 9.38 L 2.09 8.67 L 2.09 7.33 L 0.58 6.62 L 1.19 4.75 L 2.82 5.07 L 3.61 3.98 L 2.8 2.52 L 4.4 1.36 L 5.53 2.59 Z M 8 6.45 A 1.55 1.55 0 1 0 8 9.55 A 1.55 1.55 0 1 0 8 6.45 Z"
        fill="url(#settings-gear-outer)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 8 3.35 A 4.65 4.65 0 1 0 8 12.65 A 4.65 4.65 0 1 0 8 3.35 Z M 8 6.45 A 1.55 1.55 0 1 0 8 9.55 A 1.55 1.55 0 1 0 8 6.45 Z"
        fill="url(#settings-gear-well)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 8 4.8 A 3.2 3.2 0 1 0 8 11.2 A 3.2 3.2 0 1 0 8 4.8 Z M 8 6.45 A 1.55 1.55 0 1 0 8 9.55 A 1.55 1.55 0 1 0 8 6.45 Z"
        fill="url(#settings-gear-hub)"
      />
    </svg>
  );
}

export function WorkspaceShell({
  activeNav,
  children,
  mobileHeader,
}: WorkspaceShellProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  const navItems = [
    {
      key: "projects" as const,
      label: "Projects",
      href: "/projects",
      icon: LayoutGrid,
      sidebarGlyph: <SidebarProjectsGlyph />,
    },
    {
      key: "insights" as const,
      label: "Insights",
      href: "/projects/lumen-banking/analytics",
      icon: BarChart3,
      sidebarGlyph: <SidebarUpRightArrow className="size-[9.5px]" />,
    },
    {
      key: "settings" as const,
      label: "Settings",
      href: "/settings",
      icon: Settings,
      sidebarGlyph: <SidebarSettingsGlyph />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-[#0e1116] flex flex-col lg:flex-row">
      <aside className="hidden lg:flex lg:w-[224px] lg:shrink-0 lg:flex-col lg:justify-between bg-white px-4 pt-[49px] pb-[27px]">
        <div>
          <div className="px-3">
            <ImpressionLogo href="/" compact />
          </div>

          <p className="mt-[38px] px-3 text-[10px] font-semibold leading-[1.35] text-[#4a515c]">
            WORKSPACE
          </p>

          <nav aria-label="Workspace" className="mt-[15px] flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={cn(
                    "flex h-[44px] items-center gap-[14px] rounded-[10px] px-[13px] text-[14px] leading-[1.35] text-[#0e1116] transition-colors",
                    isActive
                      ? "bg-[#e7dffa] font-semibold"
                      : "font-normal hover:bg-[#efede7]"
                  )}
                >
                  <span className="flex w-4 items-center justify-center">
                    {item.sidebarGlyph}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="px-3">
          <p className="text-[13px] font-semibold leading-[1.35] text-[#0e1116]">
            Personal workspace
          </p>
          <p className="mt-[6px] text-[11px] font-normal leading-[1.35] text-[#4a515c]">
            Connected with Google
          </p>
          <Link
            href="/welcome"
            className="mt-[27px] inline-flex items-center gap-1.5 text-[11px] font-normal leading-[1.35] text-[#4a515c] hover:text-[#0e1116]"
          >
            <span>Help &amp; documentation</span>
            <SidebarUpRightArrow className="size-[8.5px]" />
          </Link>
        </div>
      </aside>

      <header className="lg:hidden bg-[#f5f4f0]">
        {mobileHeader ? (
          mobileHeader
        ) : (
          <div className="relative z-50">
            <div className="flex h-[74px] items-center justify-between px-6">
              <ImpressionLogo href="/" compact />
              <button
                type="button"
                aria-expanded={profileOpen}
                aria-label={
                  profileOpen ? "Close profile menu" : "Open profile menu"
                }
                onClick={() => setProfileOpen((prev) => !prev)}
                className={cn(
                  "inline-flex size-[40px] items-center justify-center rounded-full border transition-colors cursor-pointer",
                  profileOpen
                    ? "border-[#0e1116] bg-[#0e1116] text-white"
                    : "border-[#e4e2db] bg-[#e7dffa] text-[#0e1116]"
                )}
              >
                <User className="size-[18px]" />
              </button>
            </div>

            {profileOpen && (
              <>
                <div
                  aria-hidden="true"
                  onClick={() => setProfileOpen(false)}
                  className="fixed inset-x-0 bottom-0 top-[74px] z-40 bg-[#0e1116]/45"
                />
                <div className="absolute inset-x-0 top-[74px] z-50 rounded-b-[20px] bg-[#f5f4f0] px-6 pb-5 pt-1 shadow-lg">
                  <div className="flex items-center gap-3 rounded-[10px] bg-white p-3">
                    <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#e7dffa] text-[#0e1116]">
                      <User className="size-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[#0e1116]">
                        Personal workspace
                      </p>
                      <p className="text-[12px] text-[#4a515c]">
                        Connected with Google
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 divide-y divide-[#e4e2db]">
                    <Link
                      href="/auth"
                      onClick={() => setProfileOpen(false)}
                      className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
                    >
                      <span>Manage Google account</span>
                      <UpRightArrowGlyph className="size-[11px]" />
                    </Link>
                    <Link
                      href="/welcome"
                      onClick={() => setProfileOpen(false)}
                      className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
                    >
                      <span>Help &amp; documentation</span>
                      <UpRightArrowGlyph className="size-[11px]" />
                    </Link>
                    <Link
                      href="/auth"
                      onClick={() => setProfileOpen(false)}
                      className="flex h-[52px] items-center justify-between text-[15px] font-medium text-[#0e1116]"
                    >
                      <span>Sign out</span>
                      <RightArrowGlyph className="size-[11px]" />
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 pb-[106px] lg:pb-12">{children}</main>

      <nav
        aria-label="Mobile workspace"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#e4e2db] bg-white px-4 pt-2 pb-4"
      >
        <div className="mx-auto grid max-w-[390px] grid-cols-3 gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  "flex h-[54px] flex-col items-center justify-center gap-1 rounded-[12px] text-[10px] leading-[1.35] text-[#0e1116]",
                  isActive ? "bg-[#d8f36a] font-semibold" : "font-normal"
                )}
              >
                <Icon className="size-5 stroke-[1.75]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
