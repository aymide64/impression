"use client";

import { useSyncExternalStore } from "react";
import {
  LUMEN_NOTES,
  LUMEN_PILLARS,
  LUMEN_TAGS,
  NORTHWIND_CLAIMS,
  NORTHWIND_NOTES,
  NORTHWIND_PILLARS,
  NORTHWIND_TAGS,
  PROJECTS,
  QUOTABLE_CLAIMS,
  QUICK_REVIEW_TAGS,
  TASKWELL_NOTES,
  TASKWELL_PILLARS,
  TASKWELL_TAGS,
  type PillarMetric,
  type ProjectSummary,
  type ReviewerNote,
  type SignalLevel,
  type TagShare,
} from "@/lib/mock-data";

export interface RoundSnapshot {
  roundNumber: number;
  totalImpressions: number;
  verifiedImpressions: number;
  approvedCount: number;
  overallScore: number;
  approvalRate: number;
  daysCollecting: number;
  linkVisits: number;
  projectOpened: number;
  pillars: PillarMetric[];
  tags: TagShare[];
  notes: ReviewerNote[];
  claims: string[];
  desktopCount: number;
  desktopResponsiveness: number;
  mobileCount: number;
  mobileResponsiveness: number;
  uxDesktopScore: number;
  uxMobileScore: number;
  speedScore: number | null;
  changesNote?: string;
  startedToday?: boolean;
}

export interface StoredProject extends ProjectSummary {
  currentRoundNumber: number;
  publishedRoundNumber: number;
  rounds: Record<number, RoundSnapshot>;
}

export interface ReviewerDraft {
  ui: number;
  ux: number;
  functionality: number;
  responsiveness: number;
  overall: number;
  tags: string[];
  stoodOut: string;
  toImprove: string;
  device: "Mobile" | "Desktop";
  role: string;
}

export interface ProjectStoreState {
  projects: StoredProject[];
  drafts: Record<string, ReviewerDraft>;
  flaggedNoteIds: Record<string, string[]>;
  excludedEntries: Record<string, boolean>;
}

const STORAGE_KEY = "impression_workspace_store_v1";

export function parseRoundNumber(roundCode: string | number): number {
  if (typeof roundCode === "number" && Number.isFinite(roundCode)) {
    return Math.max(1, Math.floor(roundCode));
  }
  const match = String(roundCode).match(/(\d+)/);
  return match ? Math.max(1, parseInt(match[1], 10)) : 1;
}

export function formatRoundLabel(roundNumber: number): string {
  return `Round ${String(Math.max(1, roundNumber)).padStart(2, "0")}`;
}

export function formatRoundCode(roundNumber: number): string {
  return `v${Math.max(1, roundNumber)}`;
}

export function computeSignalFromTotal(total: number): SignalLevel {
  if (total >= 30) return "Strong Signal";
  if (total >= 10) return "Moderate Signal";
  return "Collecting";
}

function emptyPillars(): PillarMetric[] {
  return [
    {
      label: "UI",
      score: 0,
      approval: 0,
      previousScore: 0,
      deltaPercent: "0 of 0",
    },
    {
      label: "UX",
      score: 0,
      approval: 0,
      previousScore: 0,
      deltaPercent: "0 of 0",
    },
    {
      label: "Functionality",
      score: 0,
      approval: 0,
      previousScore: 0,
      deltaPercent: "0 of 0",
    },
    {
      label: "Responsiveness",
      score: 0,
      approval: 0,
      previousScore: 0,
      deltaPercent: "0 of 0",
      highlightLilac: true,
    },
  ];
}

function emptyTags(): TagShare[] {
  return QUICK_REVIEW_TAGS.map((label, index) => ({
    label,
    percent: 0,
    countText: "0 of 0",
    positive: index < 3,
  }));
}

function makeScaledPillars(
  score: number,
  approval: number,
  total: number,
  prevBase?: number
): PillarMetric[] {
  const clampScore = (val: number) =>
    Number(Math.min(5, Math.max(1, val)).toFixed(1));
  const clampPct = (val: number) =>
    Math.min(100, Math.max(0, Math.round(val)));
  const specs = [
    { label: "UI", delta: 0.2, appDelta: 6, lilac: false },
    { label: "UX", delta: -0.1, appDelta: -4, lilac: false },
    { label: "Functionality", delta: 0.1, appDelta: 4, lilac: false },
    { label: "Responsiveness", delta: -0.3, appDelta: -10, lilac: true },
  ];

  return specs.map((spec) => {
    const s = clampScore(score + spec.delta);
    const a = clampPct(approval + spec.appDelta);
    const prev = clampScore((prevBase ?? s) - (prevBase ? 0.3 : 0));
    const pctChange =
      prev > 0 ? `+${Math.max(1, Math.round(((s - prev) / prev) * 100))}%` : "";
    const approved = Math.round((a / 100) * total);
    return {
      label: spec.label,
      score: s,
      approval: a,
      previousScore: prev,
      deltaPercent: total < 10 ? `${approved} of ${total}` : pctChange,
      highlightLilac: spec.lilac,
    };
  });
}

function makeScaledTags(total: number): TagShare[] {
  const basePercents = [68, 56, 40, 22, 12, 4];
  return QUICK_REVIEW_TAGS.map((label, idx) => {
    const pct = total === 0 ? 0 : basePercents[idx];
    const count = Math.round((pct / 100) * total);
    return {
      label,
      percent: pct,
      countText: total < 10 ? `${count} of ${total}` : undefined,
      positive: idx < 3,
    };
  });
}

export function buildClaimsForRound(
  round: RoundSnapshot,
  prevRound?: RoundSnapshot
): string[] {
  if (round.totalImpressions < 10) return [];
  const uiPillar = round.pillars.find((p) => p.label === "UI") ?? round.pillars[0];
  const topTag = round.tags[0];
  const claims: string[] = [
    `Rated ${round.overallScore.toFixed(1)}/5 overall from ${round.totalImpressions} impressions, including ${round.verifiedImpressions} verified.`,
  ];

  if (uiPillar && topTag) {
    claims.push(
      `${uiPillar.approval}% scored UI quality 4/5 or higher; ${topTag.percent}% cited “${topTag.label}”.`
    );
  }

  if (prevRound && prevRound.totalImpressions >= 10 && prevRound.mobileResponsiveness > 0) {
    const prevResp = prevRound.mobileResponsiveness;
    const currResp = round.mobileResponsiveness || round.pillars[3]?.score || 3.9;
    const pctDelta = Math.round(((currResp - prevResp) / prevResp) * 100);
    const sign = pctDelta >= 0 ? "+" : "";
    claims.push(
      `Mobile responsiveness improved from ${prevResp.toFixed(1)} to ${currResp.toFixed(1)} (${sign}${pctDelta}%).`
    );
  }

  claims.push(`${round.approvalRate}% rated the project 4/5 or higher overall.`);
  return claims;
}

function buildInitialRounds(project: ProjectSummary): {
  currentRoundNumber: number;
  publishedRoundNumber: number;
  rounds: Record<number, RoundSnapshot>;
} {
  const currentRoundNumber = parseRoundNumber(project.round);

  if (project.id === "lumen-banking") {
    const round1: RoundSnapshot = {
      roundNumber: 1,
      totalImpressions: 28,
      verifiedImpressions: 21,
      approvedCount: 21,
      overallScore: 3.9,
      approvalRate: 75,
      daysCollecting: 10,
      linkVisits: 112,
      projectOpened: 80,
      pillars: LUMEN_PILLARS.map((p) => ({
        ...p,
        score: p.previousScore,
        approval: Math.max(50, p.approval - 14),
        deltaPercent: "",
      })),
      tags: makeScaledTags(28),
      notes: NORTHWIND_NOTES,
      claims: [
        "Rated 3.9/5 overall from 28 impressions, including 21 verified.",
        "79% scored UI quality 4/5 or higher; 68% cited “Clean UI”.",
        "75% rated the project 4/5 or higher overall.",
      ],
      desktopCount: 14,
      desktopResponsiveness: 4.1,
      mobileCount: 14,
      mobileResponsiveness: 3.1,
      uxDesktopScore: 4.0,
      uxMobileScore: 3.5,
      speedScore: 88,
    };

    const round2: RoundSnapshot = {
      roundNumber: 2,
      totalImpressions: 42,
      verifiedImpressions: 34,
      approvedCount: 37,
      overallScore: 4.5,
      approvalRate: 88,
      daysCollecting: 12,
      linkVisits: 168,
      projectOpened: 121,
      pillars: LUMEN_PILLARS,
      tags: LUMEN_TAGS,
      notes: LUMEN_NOTES,
      claims: QUOTABLE_CLAIMS,
      desktopCount: 23,
      desktopResponsiveness: 4.5,
      mobileCount: 19,
      mobileResponsiveness: 3.9,
      uxDesktopScore: 4.5,
      uxMobileScore: 4.3,
      speedScore: 92,
    };

    return {
      currentRoundNumber: 2,
      publishedRoundNumber: 2,
      rounds: { 1: round1, 2: round2 },
    };
  }

  if (project.id === "northwind-portfolio") {
    return {
      currentRoundNumber: 1,
      publishedRoundNumber: 1,
      rounds: {
        1: {
          roundNumber: 1,
          totalImpressions: 18,
          verifiedImpressions: 14,
          approvedCount: 15,
          overallScore: 4.3,
          approvalRate: 83,
          daysCollecting: 9,
          linkVisits: 64,
          projectOpened: 41,
          pillars: NORTHWIND_PILLARS,
          tags: NORTHWIND_TAGS,
          notes: NORTHWIND_NOTES,
          claims: NORTHWIND_CLAIMS,
          desktopCount: 11,
          desktopResponsiveness: 4.2,
          mobileCount: 7,
          mobileResponsiveness: 3.6,
          uxDesktopScore: 4.3,
          uxMobileScore: 3.9,
          speedScore: 89,
        },
      },
    };
  }

  if (project.id === "taskwell-mvp") {
    return {
      currentRoundNumber: 1,
      publishedRoundNumber: 1,
      rounds: {
        1: {
          roundNumber: 1,
          totalImpressions: 7,
          verifiedImpressions: 4,
          approvedCount: 5,
          overallScore: 3.9,
          approvalRate: 71,
          daysCollecting: 3,
          linkVisits: 38,
          projectOpened: 22,
          pillars: TASKWELL_PILLARS,
          tags: TASKWELL_TAGS,
          notes: TASKWELL_NOTES,
          claims: [],
          desktopCount: 4,
          desktopResponsiveness: 3.8,
          mobileCount: 3,
          mobileResponsiveness: 3.3,
          uxDesktopScore: 4.0,
          uxMobileScore: 3.7,
          speedScore: 85,
        },
      },
    };
  }

  const rounds: Record<number, RoundSnapshot> = {};
  for (let r = 1; r <= currentRoundNumber; r += 1) {
    const isLatest = r === currentRoundNumber;
    const total = isLatest
      ? project.totalImpressions
      : Math.max(10, project.totalImpressions - (currentRoundNumber - r) * 8);
    const verified = isLatest
      ? project.verifiedImpressions
      : Math.round(total * 0.78);
    const score = isLatest
      ? project.overallScore
      : Number(Math.max(3.2, project.overallScore - (currentRoundNumber - r) * 0.3).toFixed(1));
    const approval = isLatest
      ? project.approvalRate
      : Math.max(60, project.approvalRate - (currentRoundNumber - r) * 6);
    const approvedCount = Math.round((approval / 100) * total);
    const desktopCount = Math.ceil(total * 0.56);
    const mobileCount = Math.max(0, total - desktopCount);
    const pillars = makeScaledPillars(score, approval, total);
    const snapshot: RoundSnapshot = {
      roundNumber: r,
      totalImpressions: total,
      verifiedImpressions: verified,
      approvedCount,
      overallScore: score,
      approvalRate: approval,
      daysCollecting: Math.max(1, project.daysCollecting - (currentRoundNumber - r) * 2),
      linkVisits: Math.max(total * 3, total + 12),
      projectOpened: Math.max(total * 2, total + 6),
      pillars,
      tags: makeScaledTags(total),
      notes:
        total < 10
          ? TASKWELL_NOTES.slice(0, Math.max(1, Math.min(3, total)))
          : total < 30
            ? NORTHWIND_NOTES
            : LUMEN_NOTES,
      claims: [],
      desktopCount,
      desktopResponsiveness: Number(Math.min(5, score + 0.1).toFixed(1)),
      mobileCount,
      mobileResponsiveness: Number(Math.max(2.5, score - 0.5).toFixed(1)),
      uxDesktopScore: Number(Math.min(5, score + 0.1).toFixed(1)),
      uxMobileScore: Number(Math.max(2.8, score - 0.2).toFixed(1)),
      speedScore: project.speedScore ?? 88,
    };
    snapshot.claims = buildClaimsForRound(snapshot, rounds[r - 1]);
    rounds[r] = snapshot;
  }

  return {
    currentRoundNumber,
    publishedRoundNumber: currentRoundNumber,
    rounds,
  };
}

function buildInitialState(): ProjectStoreState {
  return {
    projects: PROJECTS.map((project) => {
      const { currentRoundNumber, publishedRoundNumber, rounds } =
        buildInitialRounds(project);
      return {
        ...project,
        signal: computeSignalFromTotal(project.totalImpressions),
        currentRoundNumber,
        publishedRoundNumber,
        rounds,
      };
    }),
    drafts: {},
    flaggedNoteIds: {},
    excludedEntries: {},
  };
}

const SERVER_STATE: ProjectStoreState = buildInitialState();

let clientState: ProjectStoreState | null = null;
const listeners = new Set<() => void>();

function ensureClientState(): ProjectStoreState {
  if (typeof window === "undefined") {
    return SERVER_STATE;
  }
  if (clientState !== null) {
    return clientState;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProjectStoreState;
      if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        const seededById = new Map(PROJECTS.map((item) => [item.id, item]));
        clientState = {
          projects: parsed.projects.map((proj) => {
            const seeded = seededById.get(proj.id);
            if (!seeded) return proj;
            return {
              ...proj,
              previewColor: proj.previewColor ?? seeded.previewColor,
              previewSiteName: proj.previewSiteName ?? seeded.previewSiteName,
              previewTitle: proj.previewTitle ?? seeded.previewTitle,
              previewDescription:
                proj.previewDescription ?? seeded.previewDescription,
            };
          }),
          drafts: parsed.drafts ?? {},
          flaggedNoteIds: parsed.flaggedNoteIds ?? {},
          excludedEntries: parsed.excludedEntries ?? {},
        };
        return clientState;
      }
    }
  } catch {
    // Fallback to clean seeded state if storage is unreadable
  }
  clientState = SERVER_STATE;
  return clientState;
}

function commitState(next: ProjectStoreState) {
  clientState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ProjectStoreState {
  return ensureClientState();
}

function getServerSnapshot(): ProjectStoreState {
  return SERVER_STATE;
}

export function useProjectStore(): ProjectStoreState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function findProjectInStore(
  projects: StoredProject[],
  idOrSlug: string
): StoredProject {
  return (
    projects.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? projects[0]
  );
}

export function useStoredProject(idOrSlug: string): StoredProject {
  const store = useProjectStore();
  return findProjectInStore(store.projects, idOrSlug);
}

export function saveReviewerDraft(slug: string, draft: ReviewerDraft) {
  const current = ensureClientState();
  commitState({
    ...current,
    drafts: {
      ...current.drafts,
      [slug]: draft,
    },
  });
}

export function createNewProject(input: {
  url: string;
  title: string;
  focus: string;
  type: ProjectSummary["type"];
  previewColor?: string;
  previewSiteName?: string;
  previewTitle?: string;
  previewDescription?: string;
}): StoredProject {
  const current = ensureClientState();
  const cleanTitle = input.title.trim() || "Untitled Project";
  const cleanUrl = input.url.trim() || "https://example.vercel.app";
  let domain = cleanUrl.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  if (!domain) domain = "example.vercel.app";

  const baseSlug =
    cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "new-project";
  let slug = baseSlug;
  let suffix = 2;
  while (current.projects.some((p) => p.id === slug || p.slug === slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const initialRound: RoundSnapshot = {
    roundNumber: 1,
    totalImpressions: 0,
    verifiedImpressions: 0,
    approvedCount: 0,
    overallScore: 0,
    approvalRate: 0,
    daysCollecting: 0,
    linkVisits: 0,
    projectOpened: 0,
    pillars: emptyPillars(),
    tags: emptyTags(),
    notes: [],
    claims: [],
    desktopCount: 0,
    desktopResponsiveness: 0,
    mobileCount: 0,
    mobileResponsiveness: 0,
    uxDesktopScore: 0,
    uxMobileScore: 0,
    speedScore: null,
    startedToday: true,
  };

  const newProject: StoredProject = {
    id: slug,
    slug,
    name: cleanTitle,
    url: cleanUrl,
    domain,
    type: input.type,
    totalImpressions: 0,
    verifiedImpressions: 0,
    overallScore: 0,
    approvalRate: 0,
    signal: "Collecting",
    round: "v1",
    symbol: "↗",
    symbolBg: current.projects.length % 2 === 0 ? "lime" : "lilac",
    focusNote:
      input.focus.trim() ||
      "Check out the onboarding flow and mobile layout.",
    daysCollecting: 0,
    speedScore: null,
    requireGoogleToSubmit: false,
    publicProofEnabled: false,
    collectImpressions: true,
    previewColor: input.previewColor,
    previewSiteName: input.previewSiteName ?? domain,
    previewTitle: input.previewTitle ?? cleanTitle,
    previewDescription: input.previewDescription,
    currentRoundNumber: 1,
    publishedRoundNumber: 1,
    rounds: { 1: initialRound },
  };

  commitState({
    ...current,
    projects: [newProject, ...current.projects],
  });

  return newProject;
}

export function startProjectNewRound(
  idOrSlug: string,
  options?: { roundName?: string; changesNote?: string }
): number {
  const current = ensureClientState();
  const target = findProjectInStore(current.projects, idOrSlug);
  const nextRoundNum = target.currentRoundNumber + 1;
  const currentRound = target.rounds[target.currentRoundNumber];

  const emptyNextRound: RoundSnapshot = {
    roundNumber: nextRoundNum,
    totalImpressions: 0,
    verifiedImpressions: 0,
    approvedCount: 0,
    overallScore: 0,
    approvalRate: 0,
    daysCollecting: 0,
    linkVisits: 0,
    projectOpened: 0,
    pillars: emptyPillars(),
    tags: emptyTags(),
    notes: [],
    claims: [],
    desktopCount: 0,
    desktopResponsiveness: 0,
    mobileCount: 0,
    mobileResponsiveness: 0,
    uxDesktopScore: 0,
    uxMobileScore: 0,
    speedScore: target.speedScore,
    changesNote: options?.changesNote?.trim() || undefined,
    startedToday: true,
  };

  const nextProjects = current.projects.map((p) => {
    if (p.id !== target.id) return p;
    return {
      ...p,
      currentRoundNumber: nextRoundNum,
      round: formatRoundCode(nextRoundNum),
      totalImpressions: 0,
      verifiedImpressions: 0,
      overallScore: 0,
      approvalRate: 0,
      signal: "Collecting" as SignalLevel,
      daysCollecting: 0,
      rounds: {
        ...p.rounds,
        ...(currentRound ? { [currentRound.roundNumber]: currentRound } : {}),
        [nextRoundNum]: emptyNextRound,
      },
    };
  });

  commitState({
    ...current,
    projects: nextProjects,
  });

  return nextRoundNum;
}

export function submitProjectImpression(
  idOrSlug: string,
  submission: {
    ui: number;
    ux: number;
    functionality: number;
    responsiveness: number;
    overall: number;
    tags?: string[];
    stoodOut?: string;
    toImprove?: string;
    verified?: boolean;
    device?: "Mobile" | "Desktop";
    role?: string;
  }
): { total: number; overall: number; roundNumber: number } {
  const current = ensureClientState();
  const target = findProjectInStore(current.projects, idOrSlug);
  const roundNum = target.currentRoundNumber;
  const existingRound = target.rounds[roundNum] ?? buildInitialRounds(target).rounds[roundNum];
  const prevRound = roundNum > 1 ? target.rounds[roundNum - 1] : undefined;

  const oldTotal = existingRound.totalImpressions;
  const newTotal = oldTotal + 1;
  const newVerified = existingRound.verifiedImpressions + (submission.verified ? 1 : 0);
  const newApproved = existingRound.approvedCount + (submission.overall >= 4 ? 1 : 0);
  const newOverallScore =
    oldTotal === 0
      ? Number(submission.overall.toFixed(1))
      : Number(
          (
            (existingRound.overallScore * oldTotal + submission.overall) /
            newTotal
          ).toFixed(1)
        );
  const newApprovalRate = Math.round((newApproved / newTotal) * 100);

  const scoreByLabel: Record<string, number> = {
    UI: submission.ui,
    UX: submission.ux,
    Functionality: submission.functionality,
    Responsiveness: submission.responsiveness,
  };

  const nextPillars = existingRound.pillars.map((pillar) => {
    const incoming = scoreByLabel[pillar.label] ?? submission.overall;
    const prevPillar = prevRound?.pillars.find((pp) => pp.label === pillar.label);
    const updatedScore =
      oldTotal === 0
        ? Number(incoming.toFixed(1))
        : Number(((pillar.score * oldTotal + incoming) / newTotal).toFixed(1));
    const oldApprovedForPillar = Math.round((pillar.approval / 100) * oldTotal);
    const newApprovedForPillar = oldApprovedForPillar + (incoming >= 4 ? 1 : 0);
    const updatedApproval = Math.round((newApprovedForPillar / newTotal) * 100);
    const baselineScore = prevPillar?.score ?? pillar.previousScore ?? updatedScore;
    let deltaPercent = `${newApprovedForPillar} of ${newTotal}`;
    if (newTotal >= 10 && baselineScore > 0) {
      const pct = Math.round(((updatedScore - baselineScore) / baselineScore) * 100);
      deltaPercent = `${pct >= 0 ? "+" : ""}${pct}%`;
    }
    return {
      ...pillar,
      score: updatedScore,
      approval: updatedApproval,
      previousScore: baselineScore,
      deltaPercent,
    };
  });

  const selectedTagSet = new Set(submission.tags ?? []);
  const nextTags = existingRound.tags.map((tag) => {
    const prevCount =
      oldTotal === 0 ? 0 : Math.round((tag.percent / 100) * oldTotal);
    const nextCount = prevCount + (selectedTagSet.has(tag.label) ? 1 : 0);
    const pct = Math.round((nextCount / newTotal) * 100);
    return {
      ...tag,
      percent: pct,
      countText: newTotal < 10 ? `${nextCount} of ${newTotal}` : undefined,
    };
  });

  const device: "Mobile" | "Desktop" = submission.device ?? "Desktop";
  const nextDesktopCount =
    existingRound.desktopCount + (device === "Desktop" ? 1 : 0);
  const nextMobileCount =
    existingRound.mobileCount + (device === "Mobile" ? 1 : 0);
  const nextDesktopResp =
    device === "Desktop"
      ? Number(
          (
            (existingRound.desktopResponsiveness * existingRound.desktopCount +
              submission.responsiveness) /
            nextDesktopCount
          ).toFixed(1)
        )
      : existingRound.desktopResponsiveness;
  const nextMobileResp =
    device === "Mobile"
      ? Number(
          (
            (existingRound.mobileResponsiveness * existingRound.mobileCount +
              submission.responsiveness) /
            nextMobileCount
          ).toFixed(1)
        )
      : existingRound.mobileResponsiveness;

  const trimmedPositive = submission.stoodOut?.trim();
  const trimmedImprove = submission.toImprove?.trim();
  const nextNotes =
    trimmedPositive || trimmedImprove
      ? [
          {
            id: `note-${Date.now()}`,
            device,
            role: submission.role?.trim() || "Reviewer",
            verified: Boolean(submission.verified),
            score: submission.overall,
            positive:
              trimmedPositive || "Clear overall flow and visual structure.",
            improve:
              trimmedImprove || "No additional improvements noted.",
          },
          ...existingRound.notes,
        ]
      : existingRound.notes;

  const updatedRound: RoundSnapshot = {
    ...existingRound,
    totalImpressions: newTotal,
    verifiedImpressions: newVerified,
    approvedCount: newApproved,
    overallScore: newOverallScore,
    approvalRate: newApprovalRate,
    daysCollecting: Math.max(1, existingRound.daysCollecting),
    linkVisits: Math.max(existingRound.linkVisits + 2, newTotal * 3),
    projectOpened: Math.max(existingRound.projectOpened + 1, newTotal * 2),
    pillars: nextPillars,
    tags: nextTags,
    notes: nextNotes,
    desktopCount: nextDesktopCount,
    desktopResponsiveness: nextDesktopResp,
    mobileCount: nextMobileCount,
    mobileResponsiveness: nextMobileResp,
    uxDesktopScore:
      device === "Desktop"
        ? Number(
            (
              (existingRound.uxDesktopScore * existingRound.desktopCount +
                submission.ux) /
              nextDesktopCount
            ).toFixed(1)
          )
        : existingRound.uxDesktopScore,
    uxMobileScore:
      device === "Mobile"
        ? Number(
            (
              (existingRound.uxMobileScore * existingRound.mobileCount +
                submission.ux) /
              nextMobileCount
            ).toFixed(1)
          )
        : existingRound.uxMobileScore,
    startedToday: false,
  };
  updatedRound.claims = buildClaimsForRound(updatedRound, prevRound);

  const nextSignal = computeSignalFromTotal(newTotal);

  const nextProjects = current.projects.map((p) => {
    if (p.id !== target.id) return p;
    return {
      ...p,
      totalImpressions: newTotal,
      verifiedImpressions: newVerified,
      overallScore: newOverallScore,
      approvalRate: newApprovalRate,
      signal: nextSignal,
      daysCollecting: updatedRound.daysCollecting,
      rounds: {
        ...p.rounds,
        [roundNum]: updatedRound,
      },
    };
  });

  commitState({
    ...current,
    projects: nextProjects,
  });

  return {
    total: newTotal,
    overall: submission.overall,
    roundNumber: roundNum,
  };
}

export function updateProjectSettingsInStore(
  idOrSlug: string,
  updates: {
    name?: string;
    url?: string;
    type?: ProjectSummary["type"];
    focusNote?: string;
    collectImpressions?: boolean;
    requireGoogleToSubmit?: boolean;
    publicProofEnabled?: boolean;
    publishedRoundNumber?: number;
    entryExcluded?: boolean;
  }
) {
  const current = ensureClientState();
  const target = findProjectInStore(current.projects, idOrSlug);
  const cleanUrl = updates.url?.trim() || target.url;
  const domain =
    cleanUrl.replace(/^https?:\/\//i, "").replace(/\/.*$/, "") || target.domain;

  const nextProjects = current.projects.map((p) => {
    if (p.id !== target.id) return p;
    return {
      ...p,
      name: updates.name?.trim() || p.name,
      url: cleanUrl,
      domain,
      type: updates.type ?? p.type,
      focusNote: updates.focusNote ?? p.focusNote,
      collectImpressions: updates.collectImpressions ?? p.collectImpressions,
      requireGoogleToSubmit:
        updates.requireGoogleToSubmit ?? p.requireGoogleToSubmit,
      publicProofEnabled: updates.publicProofEnabled ?? p.publicProofEnabled,
      publishedRoundNumber:
        updates.publishedRoundNumber ?? p.publishedRoundNumber,
    };
  });

  commitState({
    ...current,
    projects: nextProjects,
    excludedEntries:
      updates.entryExcluded !== undefined
        ? { ...current.excludedEntries, [target.id]: updates.entryExcluded }
        : current.excludedEntries,
  });
}

export function toggleFlaggedNoteInStore(projectId: string, noteId: string) {
  const current = ensureClientState();
  const existing = current.flaggedNoteIds[projectId] ?? [];
  const next = existing.includes(noteId)
    ? existing.filter((id) => id !== noteId)
    : [...existing, noteId];
  commitState({
    ...current,
    flaggedNoteIds: {
      ...current.flaggedNoteIds,
      [projectId]: next,
    },
  });
}
