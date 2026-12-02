export type BuildStatus =
  | "running"
  | "queued"
  | "pending"
  | "success"
  | "failed";

export type BuildType = "full" | "incremental" | "custom";

export type Build = {
  id: string;
  pipeline: string;
  branch: string;
  trigger: { initials: string; name: string };
  status: BuildStatus;
  duration: string;
  started: string;
  artifacts: number;
  commit: string;
  stages: StageState[];
};

export type StageState = {
  id: string;
  label: string;
  icon: string;
  state: "done" | "running" | "queued";
  duration: string;
};

export const buildKpis = [
  {
    id: "total",
    label: "Total Builds",
    value: "328",
    delta: "+22% vs last 30d",
    trend: "up" as const,
    good: true,
    tone: "brand" as const,
    icon: "boxes",
    series: [12, 16, 14, 20, 18, 24, 21, 27, 25, 30, 28, 33],
  },
  {
    id: "successful",
    label: "Successful",
    value: "302",
    delta: "92.1% success rate",
    trend: "up" as const,
    good: true,
    tone: "success" as const,
    icon: "check-circle",
    series: [88, 90, 89, 92, 91, 93, 92, 94, 93, 95, 94, 96],
  },
  {
    id: "failed",
    label: "Failed",
    value: "14",
    delta: "4.3% failure rate",
    trend: "down" as const,
    good: false,
    tone: "danger" as const,
    icon: "x",
    series: [8, 6, 7, 5, 6, 4, 5, 3, 4, 3, 2, 2],
  },
  {
    id: "progress",
    label: "In Progress",
    value: "5",
    delta: "1.5% of total",
    trend: "up" as const,
    good: true,
    tone: "warn" as const,
    icon: "clock",
    series: [1, 2, 1, 3, 2, 3, 2, 4, 3, 4, 4, 5],
  },
  {
    id: "avg",
    label: "Avg. Build Time",
    value: "6m 24s",
    delta: "-18% vs last 30d",
    trend: "down" as const,
    good: true,
    tone: "success" as const,
    icon: "gauge",
    series: [9, 9, 8, 8, 7.5, 8, 7, 7, 6.8, 6.5, 6.5, 6.4],
  },
];

export const pipelines = [
  {
    id: "pl-customer",
    name: "Customer Portal — CI Build",
    icon: "rocket",
    description: "Typecheck, unit tests, bundle and package the customer portal.",
    branches: ["main", "develop", "release/2.1.0"],
    stages: ["Checkout", "Build", "Unit Tests", "Code Analysis", "Security Scan", "Package"],
    runs: 142,
    successRate: 94,
    avgDuration: "6m 24s",
    lastRun: "Today, 11:20 AM",
    status: "active" as const,
    artifacts: 328,
  },
  {
    id: "pl-frontend",
    name: "Frontend — Build & Test",
    icon: "monitor",
    description: "Playwright suite and visual regression for the web app.",
    branches: ["feature/ui-refresh", "main"],
    stages: ["Checkout", "Build", "Unit Tests", "Browser Tests", "Package"],
    runs: 96,
    successRate: 91,
    avgDuration: "5m 48s",
    lastRun: "Today, 11:18 AM",
    status: "active" as const,
    artifacts: 214,
  },
  {
    id: "pl-backend",
    name: "Backend — CI Build",
    icon: "server",
    description: "Compile services, run integration tests and publish images.",
    branches: ["feature/api-v2", "develop", "main"],
    stages: ["Checkout", "Compile", "Integration Tests", "Container Build", "Package"],
    runs: 118,
    successRate: 89,
    avgDuration: "7m 26s",
    lastRun: "Today, 11:12 AM",
    status: "active" as const,
    artifacts: 186,
  },
  {
    id: "pl-integration",
    name: "Integration Build",
    icon: "network",
    description: "Cross-service contract tests against the staging stack.",
    branches: ["develop", "release/2.1.0"],
    stages: ["Checkout", "Compose Stack", "Contract Tests", "Smoke Tests", "Package"],
    runs: 64,
    successRate: 86,
    avgDuration: "8m 03s",
    lastRun: "Today, 11:10 AM",
    status: "active" as const,
    artifacts: 52,
  },
  {
    id: "pl-release",
    name: "Release Build (v2.0.0)",
    icon: "git-branch",
    description: "Signed, immutable release artifacts with SBOM attestation.",
    branches: ["release/v2.0.0"],
    stages: ["Checkout", "Build", "SBOM", "Sign", "Publish"],
    runs: 18,
    successRate: 100,
    avgDuration: "12m 17s",
    lastRun: "Today, 11:08 AM",
    status: "paused" as const,
    artifacts: 18,
  },
];

const runningStages: StageState[] = [
  { id: "checkout", label: "Checkout", icon: "git-branch", state: "done", duration: "12s" },
  { id: "build", label: "Build", icon: "hammer", state: "done", duration: "1m 24s" },
  { id: "unit", label: "Unit Tests", icon: "test", state: "done", duration: "2m 11s" },
  { id: "analysis", label: "Code Analysis", icon: "search", state: "running", duration: "38s" },
  { id: "security", label: "Security Scan", icon: "shield", state: "queued", duration: "—" },
  { id: "package", label: "Package", icon: "boxes", state: "queued", duration: "—" },
];

export const initialQueue: Build[] = [
  {
    id: "BLD-4827",
    pipeline: "Customer Portal — CI Build",
    branch: "main",
    trigger: { initials: "AR", name: "A. Rao" },
    status: "running",
    duration: "2m 14s",
    started: "Today, 11:20 AM",
    artifacts: 3,
    commit: "9f3c2d1",
    stages: runningStages,
  },
  {
    id: "BLD-4826",
    pipeline: "Frontend — Build & Test",
    branch: "feature/ui-refresh",
    trigger: { initials: "SK", name: "S. Kumar" },
    status: "queued",
    duration: "—",
    started: "Today, 11:18 AM",
    artifacts: 0,
    commit: "b71e40a",
    stages: runningStages.map((stage) => ({ ...stage, state: "queued", duration: "—" })),
  },
  {
    id: "BLD-4825",
    pipeline: "Backend — CI Build",
    branch: "feature/api-v2",
    trigger: { initials: "PM", name: "P. Mehta" },
    status: "running",
    duration: "4m 03s",
    started: "Today, 11:12 AM",
    artifacts: 2,
    commit: "44ac9e7",
    stages: [
      { id: "checkout", label: "Checkout", icon: "git-branch", state: "done", duration: "9s" },
      { id: "compile", label: "Compile", icon: "hammer", state: "done", duration: "1m 08s" },
      { id: "integration", label: "Integration Tests", icon: "test", state: "running", duration: "2m 41s" },
      { id: "container", label: "Container Build", icon: "boxes", state: "queued", duration: "—" },
      { id: "package", label: "Package", icon: "layers", state: "queued", duration: "—" },
    ],
  },
  {
    id: "BLD-4824",
    pipeline: "Integration Build",
    branch: "develop",
    trigger: { initials: "DC", name: "D. Chen" },
    status: "queued",
    duration: "—",
    started: "Today, 11:10 AM",
    artifacts: 0,
    commit: "c02f815",
    stages: runningStages.map((stage) => ({ ...stage, state: "queued", duration: "—" })),
  },
  {
    id: "BLD-4823",
    pipeline: "Release Build (v2.0.0)",
    branch: "release/v2.0.0",
    trigger: { initials: "MR", name: "M. Roy" },
    status: "pending",
    duration: "—",
    started: "Today, 11:08 AM",
    artifacts: 0,
    commit: "1de77b9",
    stages: runningStages.map((stage) => ({ ...stage, state: "queued", duration: "—" })),
  },
];

export const recentBuilds: Build[] = [
  {
    id: "BLD-4822",
    pipeline: "Customer Portal — CI Build",
    branch: "main",
    trigger: { initials: "AR", name: "A. Rao" },
    status: "success",
    duration: "6m 11s",
    started: "Today, 11:04 AM",
    artifacts: 3,
    commit: "7ab21c4",
    stages: [],
  },
  {
    id: "BLD-4821",
    pipeline: "Frontend — Build & Test",
    branch: "feature/ui-refresh",
    trigger: { initials: "SK", name: "S. Kumar" },
    status: "success",
    duration: "5m 48s",
    started: "Today, 10:52 AM",
    artifacts: 2,
    commit: "e19b307",
    stages: [],
  },
  {
    id: "BLD-4820",
    pipeline: "Backend — CI Build",
    branch: "feature/api-v2",
    trigger: { initials: "PM", name: "P. Mehta" },
    status: "failed",
    duration: "7m 26s",
    started: "Today, 10:41 AM",
    artifacts: 2,
    commit: "3f0c8d2",
    stages: [],
  },
  {
    id: "BLD-4819",
    pipeline: "Integration Build",
    branch: "develop",
    trigger: { initials: "DC", name: "D. Chen" },
    status: "success",
    duration: "8m 03s",
    started: "Today, 10:27 AM",
    artifacts: 4,
    commit: "5b6a9f1",
    stages: [],
  },
  {
    id: "BLD-4818",
    pipeline: "Release Build (v2.0.0)",
    branch: "release/v2.0.0",
    trigger: { initials: "MR", name: "M. Roy" },
    status: "success",
    duration: "12m 17s",
    started: "Today, 10:09 AM",
    artifacts: 5,
    commit: "0c4d2e8",
    stages: [],
  },
  {
    id: "BLD-4817",
    pipeline: "Customer Portal — CI Build",
    branch: "develop",
    trigger: { initials: "AR", name: "A. Rao" },
    status: "success",
    duration: "6m 02s",
    started: "Yesterday, 6:42 PM",
    artifacts: 3,
    commit: "9e7f113",
    stages: [],
  },
  {
    id: "BLD-4816",
    pipeline: "Frontend — Build & Test",
    branch: "main",
    trigger: { initials: "LT", name: "L. Thomas" },
    status: "failed",
    duration: "4m 51s",
    started: "Yesterday, 6:12 PM",
    artifacts: 1,
    commit: "d82a55c",
    stages: [],
  },
  {
    id: "BLD-4815",
    pipeline: "Integration Build",
    branch: "release/2.1.0",
    trigger: { initials: "DC", name: "D. Chen" },
    status: "success",
    duration: "8m 44s",
    started: "Yesterday, 5:48 PM",
    artifacts: 4,
    commit: "af10b62",
    stages: [],
  },
];

export const recentActivity = [
  {
    id: "ev-1",
    time: "11:20 AM",
    build: "BLD-4827",
    message: "Pipeline started on main",
    status: "running" as const,
  },
  {
    id: "ev-2",
    time: "11:16 AM",
    build: "BLD-4822",
    message: "Artifacts published · 3 files",
    status: "success" as const,
  },
  {
    id: "ev-3",
    time: "10:48 AM",
    build: "BLD-4820",
    message: "Integration tests failed · 2 assertions",
    status: "failed" as const,
  },
  {
    id: "ev-4",
    time: "10:27 AM",
    build: "BLD-4819",
    message: "Security scan passed · SBOM attached",
    status: "success" as const,
  },
];

export const artifacts = [
  {
    id: "ART-1204",
    name: "customer-portal-2.1.0.tar.gz",
    build: "BLD-4822",
    pipeline: "Customer Portal — CI Build",
    size: "48.2 MB",
    digest: "sha256:9f3c…2d14",
    created: "Today, 11:16 AM",
    kind: "archive" as const,
  },
  {
    id: "ART-1203",
    name: "frontend-dist-2.1.0.zip",
    build: "BLD-4821",
    pipeline: "Frontend — Build & Test",
    size: "12.6 MB",
    digest: "sha256:7ab2…c4e0",
    created: "Today, 10:58 AM",
    kind: "archive" as const,
  },
  {
    id: "ART-1202",
    name: "portal-api-2.1.0.docker",
    build: "BLD-4820",
    pipeline: "Backend — CI Build",
    size: "186 MB",
    digest: "sha256:3f0c…8d21",
    created: "Today, 10:49 AM",
    kind: "container" as const,
  },
  {
    id: "ART-1201",
    name: "sbom.cdx.json",
    build: "BLD-4819",
    pipeline: "Integration Build",
    size: "1.4 MB",
    digest: "sha256:5b6a…9f13",
    created: "Today, 10:35 AM",
    kind: "sbom" as const,
  },
  {
    id: "ART-1200",
    name: "release-notes-v2.0.0.md",
    build: "BLD-4818",
    pipeline: "Release Build (v2.0.0)",
    size: "38 KB",
    digest: "sha256:0c4d…2e88",
    created: "Today, 10:22 AM",
    kind: "doc" as const,
  },
  {
    id: "ART-1199",
    name: "portal-api-2.0.0.docker",
    build: "BLD-4815",
    pipeline: "Integration Build",
    size: "181 MB",
    digest: "sha256:af10…b62d",
    created: "Yesterday, 5:56 PM",
    kind: "container" as const,
  },
];

export const statusMeta: Record<
  BuildStatus,
  { label: string; tone: "success" | "danger" | "brand" | "warn" | "info"; icon: string }
> = {
  running: { label: "Running", tone: "success", icon: "loader" },
  queued: { label: "Queued", tone: "info", icon: "clock" },
  pending: { label: "Pending", tone: "warn", icon: "clock" },
  success: { label: "Success", tone: "success", icon: "check-circle" },
  failed: { label: "Failed", tone: "danger", icon: "x" },
};

export const buildTypes: { id: BuildType; label: string; icon: string; hint: string }[] = [
  { id: "full", label: "Full Build", icon: "layers", hint: "Clean checkout and full compile" },
  { id: "incremental", label: "Incremental", icon: "refresh", hint: "Reuse unchanged modules" },
  { id: "custom", label: "Custom", icon: "settings", hint: "Choose stages manually" },
];

export const buildOptions = [
  { id: "tests", label: "Run Tests", detail: "Unit and integration suites", default: true },
  { id: "analysis", label: "Code Analysis", detail: "Lint, types and complexity", default: true },
  { id: "security", label: "Security Scan", detail: "SAST, secrets and dependencies", default: false },
  { id: "artifacts", label: "Package Artifacts", detail: "Archive with digest attestation", default: true },
];

export const assignees = [
  { initials: "AR", name: "A. Rao" },
  { initials: "SK", name: "S. Kumar" },
  { initials: "PM", name: "P. Mehta" },
  { initials: "DC", name: "D. Chen" },
  { initials: "MR", name: "M. Roy" },
  { initials: "LT", name: "L. Thomas" },
];
