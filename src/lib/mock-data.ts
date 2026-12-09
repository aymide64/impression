export type SignalLevel = "Strong Signal" | "Moderate Signal" | "Collecting";

export interface ProjectSummary {
  id: string;
  slug: string;
  name: string;
  url: string;
  domain: string;
  type: "Web App" | "Portfolio" | "Landing Page" | "Prototype";
  totalImpressions: number;
  verifiedImpressions: number;
  overallScore: number;
  approvalRate: number;
  signal: SignalLevel;
  round: string;
  symbol: string;
  symbolBg: "lime" | "lilac";
  focusNote: string;
  daysCollecting: number;
  speedScore: number | null;
  requireGoogleToSubmit: boolean;
  publicProofEnabled: boolean;
  collectImpressions: boolean;
}

export interface PillarMetric {
  label: string;
  score: number;
  approval: number;
  previousScore: number;
  deltaPercent: string;
  highlightLilac?: boolean;
}

export interface TagShare {
  label: string;
  percent: number;
  positive: boolean;
}

export interface ReviewerNote {
  id: string;
  device: "Mobile" | "Desktop";
  role: string;
  verified: boolean;
  score: number;
  positive: string;
  improve: string;
  flagged?: boolean;
}

export const PROJECTS: ProjectSummary[] = [
  {
    id: "lumen-banking",
    slug: "lumen-banking",
    name: "Lumen Banking Redesign",
    url: "https://lumen-bank.vercel.app",
    domain: "lumen-bank.vercel.app",
    type: "Web App",
    totalImpressions: 42,
    verifiedImpressions: 34,
    overallScore: 4.5,
    approvalRate: 88,
    signal: "Strong Signal",
    round: "v2",
    symbol: "↗",
    symbolBg: "lime",
    focusNote: "Check out the onboarding flow and mobile layout.",
    daysCollecting: 12,
    speedScore: 92,
    requireGoogleToSubmit: false,
    publicProofEnabled: true,
    collectImpressions: true,
  },
  {
    id: "northwind-portfolio",
    slug: "northwind-portfolio",
    name: "Northwind Portfolio",
    url: "https://northwind.design",
    domain: "northwind.design",
    type: "Portfolio",
    totalImpressions: 18,
    verifiedImpressions: 14,
    overallScore: 4.3,
    approvalRate: 83,
    signal: "Moderate Signal",
    round: "v1",
    symbol: "◈",
    symbolBg: "lilac",
    focusNote: "Review case study readability and navigation.",
    daysCollecting: 8,
    speedScore: 89,
    requireGoogleToSubmit: false,
    publicProofEnabled: true,
    collectImpressions: true,
  },
  {
    id: "taskwell-mvp",
    slug: "taskwell-mvp",
    name: "Taskwell MVP",
    url: "https://app.taskwell.io",
    domain: "app.taskwell.io",
    type: "Web App",
    totalImpressions: 7,
    verifiedImpressions: 4,
    overallScore: 3.9,
    approvalRate: 71,
    signal: "Collecting",
    round: "v1",
    symbol: "✓",
    symbolBg: "lilac",
    focusNote: "Test creating and assigning your first task.",
    daysCollecting: 4,
    speedScore: 85,
    requireGoogleToSubmit: false,
    publicProofEnabled: false,
    collectImpressions: true,
  },
  {
    id: "orbit-landing",
    slug: "orbit-landing",
    name: "Orbit Landing Page",
    url: "https://orbit-labs.framer.website",
    domain: "orbit-labs.framer.website",
    type: "Landing Page",
    totalImpressions: 31,
    verifiedImpressions: 25,
    overallScore: 4.5,
    approvalRate: 90,
    signal: "Strong Signal",
    round: "v3",
    symbol: "◎",
    symbolBg: "lime",
    focusNote: "Check hero clarity and pricing table legibility.",
    daysCollecting: 15,
    speedScore: 94,
    requireGoogleToSubmit: true,
    publicProofEnabled: true,
    collectImpressions: true,
  },
  {
    id: "fieldnotes-prototype",
    slug: "fieldnotes-prototype",
    name: "Fieldnotes Prototype",
    url: "https://figma.com/proto/fieldnotes",
    domain: "figma.com/proto/fieldnotes",
    type: "Prototype",
    totalImpressions: 3,
    verifiedImpressions: 1,
    overallScore: 4.1,
    approvalRate: 67,
    signal: "Collecting",
    round: "v1",
    symbol: "≡",
    symbolBg: "lilac",
    focusNote: "Walk through the audio capture flow.",
    daysCollecting: 2,
    speedScore: null,
    requireGoogleToSubmit: false,
    publicProofEnabled: false,
    collectImpressions: true,
  },
  {
    id: "meridian-dashboard",
    slug: "meridian-dashboard",
    name: "Meridian Dashboard",
    url: "https://meridian-dev.onrender.com",
    domain: "meridian-dev.onrender.com",
    type: "Web App",
    totalImpressions: 12,
    verifiedImpressions: 8,
    overallScore: 3.6,
    approvalRate: 67,
    signal: "Moderate Signal",
    round: "v1",
    symbol: "▦",
    symbolBg: "lilac",
    focusNote: "Check filter responsiveness on smaller screens.",
    daysCollecting: 9,
    speedScore: 78,
    requireGoogleToSubmit: false,
    publicProofEnabled: false,
    collectImpressions: true,
  },
];

export const LUMEN_PILLARS: PillarMetric[] = [
  {
    label: "UI",
    score: 4.6,
    approval: 93,
    previousScore: 4.1,
    deltaPercent: "+12%",
  },
  {
    label: "UX",
    score: 4.4,
    approval: 88,
    previousScore: 3.6,
    deltaPercent: "+22%",
  },
  {
    label: "Functionality",
    score: 4.6,
    approval: 95,
    previousScore: 4.3,
    deltaPercent: "+7%",
  },
  {
    label: "Responsiveness",
    score: 4.2,
    approval: 81,
    previousScore: 3.3,
    deltaPercent: "+27%",
    highlightLilac: true,
  },
];

export const LUMEN_TAGS: TagShare[] = [
  { label: "Clean UI", percent: 74, positive: true },
  { label: "Easy to navigate", percent: 62, positive: true },
  { label: "Fast & smooth", percent: 45, positive: true },
  { label: "Mobile issues", percent: 24, positive: false },
  { label: "Confusing layout", percent: 14, positive: false },
  { label: "Broken feature", percent: 5, positive: false },
];

export const LUMEN_NOTES: ReviewerNote[] = [
  {
    id: "note-1",
    device: "Mobile",
    role: "Developer",
    verified: true,
    score: 3,
    positive: "Onboarding feels calm and the copy is clear.",
    improve: "Tap targets on the pricing page are tiny.",
  },
  {
    id: "note-2",
    device: "Desktop",
    role: "Designer",
    verified: true,
    score: 4,
    positive: "Strong type hierarchy and spacing.",
    improve: "Grey captions are low contrast.",
  },
  {
    id: "note-3",
    device: "Mobile",
    role: "Client",
    verified: false,
    score: 3,
    positive: "Easy to see what the product does.",
    improve: "Menu overlaps the main button on small screens.",
  },
  {
    id: "note-4",
    device: "Desktop",
    role: "General User",
    verified: true,
    score: 4,
    positive: "The dashboard preview is convincing.",
    improve: "Add a way to compare plans.",
  },
];

export const QUOTABLE_CLAIMS = [
  "Rated 4.5/5 overall from 42 impressions, including 34 verified.",
  "93% scored UI quality 4/5 or higher; 74% cited “Clean UI”.",
  "Mobile responsiveness improved from 3.1 to 3.9 (+26%).",
  "88% rated the project 4/5 or higher overall.",
];

export const QUICK_REVIEW_TAGS = [
  "Clean UI",
  "Easy to navigate",
  "Fast & smooth",
  "Mobile issues",
  "Confusing layout",
  "Broken feature",
];

export function getProjectByIdOrSlug(idOrSlug: string): ProjectSummary {
  return (
    PROJECTS.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? PROJECTS[0]
  );
}
