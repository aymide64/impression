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
  previewColor?: string;
  previewSiteName?: string;
  previewTitle?: string;
  previewDescription?: string;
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
  countText?: string;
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
    previewColor: "#067b58",
    previewSiteName: "lumen",
    previewTitle: "Banking that keeps up with how you work.",
    previewDescription: "Your money. A little more in balance.",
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
    daysCollecting: 9,
    speedScore: 89,
    requireGoogleToSubmit: false,
    publicProofEnabled: true,
    collectImpressions: true,
    previewColor: "#4f46e5",
    previewSiteName: "northwind.design",
    previewTitle: "Northwind Portfolio",
    previewDescription:
      "Selected product design case studies, design systems, and interactive web work.",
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
    daysCollecting: 3,
    speedScore: 85,
    requireGoogleToSubmit: false,
    publicProofEnabled: false,
    collectImpressions: true,
    previewColor: "#2563eb",
    previewSiteName: "taskwell",
    previewTitle: "Taskwell MVP",
    previewDescription:
      "Lightweight task tracking built for small teams. Plan sprints and assign work in seconds.",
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
    previewColor: "#0f766e",
    previewSiteName: "orbit-labs",
    previewTitle: "Orbit Landing Page",
    previewDescription:
      "Automated release notes and product changelogs synced directly from your pull requests.",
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
    previewColor: "#7c3aed",
    previewSiteName: "fieldnotes",
    previewTitle: "Fieldnotes Prototype",
    previewDescription:
      "Capture voice memos on the go and organize messy thoughts into structured action items.",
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
    previewColor: "#1d4ed8",
    previewSiteName: "meridian",
    previewTitle: "Meridian Dashboard",
    previewDescription:
      "Real-time revenue, retention, and cohort analytics in one clean workspace.",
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

export const TASKWELL_PILLARS: PillarMetric[] = [
  {
    label: "UI",
    score: 4.1,
    approval: 86,
    previousScore: 4.1,
    deltaPercent: "6 of 7",
  },
  {
    label: "UX",
    score: 3.9,
    approval: 71,
    previousScore: 3.9,
    deltaPercent: "5 of 7",
  },
  {
    label: "Functionality",
    score: 4.0,
    approval: 71,
    previousScore: 4.0,
    deltaPercent: "5 of 7",
  },
  {
    label: "Responsiveness",
    score: 3.6,
    approval: 57,
    previousScore: 3.6,
    deltaPercent: "4 of 7",
    highlightLilac: true,
  },
];

export const TASKWELL_TAGS: TagShare[] = [
  { label: "Clean UI", percent: 57, countText: "4 of 7", positive: true },
  {
    label: "Easy to navigate",
    percent: 57,
    countText: "4 of 7",
    positive: true,
  },
  {
    label: "Fast & smooth",
    percent: 43,
    countText: "3 of 7",
    positive: true,
  },
  {
    label: "Mobile issues",
    percent: 29,
    countText: "2 of 7",
    positive: false,
  },
  {
    label: "Confusing layout",
    percent: 14,
    countText: "1 of 7",
    positive: false,
  },
  {
    label: "Broken feature",
    percent: 0,
    countText: "0 of 7",
    positive: false,
  },
];

export const TASKWELL_NOTES: ReviewerNote[] = [
  {
    id: "tw-1",
    device: "Mobile",
    role: "Developer",
    verified: true,
    score: 3,
    positive: "Adding a task is quick.",
    improve: "The date picker is hard to reach.",
  },
  {
    id: "tw-2",
    device: "Desktop",
    role: "Designer",
    verified: true,
    score: 4,
    positive: "Clean board and clear labels.",
    improve: "Empty lists need a hint.",
  },
  {
    id: "tw-3",
    device: "Desktop",
    role: "General User",
    verified: false,
    score: 5,
    positive: "I understood it straight away.",
    improve: "Let me sort by due date.",
  },
];

export const NORTHWIND_PILLARS: PillarMetric[] = [
  {
    label: "UI",
    score: 4.5,
    approval: 89,
    previousScore: 4.5,
    deltaPercent: "",
  },
  {
    label: "UX",
    score: 4.2,
    approval: 78,
    previousScore: 4.2,
    deltaPercent: "",
  },
  {
    label: "Functionality",
    score: 4.4,
    approval: 83,
    previousScore: 4.4,
    deltaPercent: "",
  },
  {
    label: "Responsiveness",
    score: 3.9,
    approval: 67,
    previousScore: 3.9,
    deltaPercent: "",
    highlightLilac: true,
  },
];

export const NORTHWIND_TAGS: TagShare[] = [
  { label: "Clean UI", percent: 61, positive: true },
  { label: "Easy to navigate", percent: 50, positive: true },
  { label: "Fast & smooth", percent: 33, positive: true },
  { label: "Mobile issues", percent: 28, positive: false },
  { label: "Confusing layout", percent: 17, positive: false },
  { label: "Broken feature", percent: 6, positive: false },
];

export const NORTHWIND_NOTES: ReviewerNote[] = [
  {
    id: "nw-1",
    device: "Desktop",
    role: "Designer",
    verified: true,
    score: 5,
    positive: "The case studies are easy to scan.",
    improve: "Show your role on each project.",
  },
  {
    id: "nw-2",
    device: "Mobile",
    role: "Client",
    verified: true,
    score: 3,
    positive: "I found the contact link quickly.",
    improve: "Images load slowly on my phone.",
  },
  {
    id: "nw-3",
    device: "Desktop",
    role: "Developer",
    verified: true,
    score: 4,
    positive: "Smooth page changes.",
    improve: "Add links to the live work.",
  },
  {
    id: "nw-4",
    device: "Mobile",
    role: "General User",
    verified: false,
    score: 4,
    positive: "Calm and easy to read.",
    improve: "The menu text is small.",
  },
];

export const NORTHWIND_CLAIMS = [
  "Rated 4.3/5 overall from 18 impressions, including 14 verified.",
  "89% scored UI quality 4/5 or higher; 61% cited “Clean UI”.",
  "83% rated the project 4/5 or higher overall.",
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
