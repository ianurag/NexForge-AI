export type DeployStatus = "in-progress" | "success" | "failed" | "queued";

export type DeploymentRow = {
  id: string;
  version: string;
  environment: "Production" | "Staging" | "Development";
  status: DeployStatus;
  deployedAt: string;
  actor: string;
  commit: string;
  digest: string;
};

export const deployTabs = [
  { id: "overview", label: "Overview", icon: "dashboard" },
  { id: "pipeline", label: "Release Pipeline", icon: "git-branch" },
  { id: "deployments", label: "Deployments", icon: "rocket" },
  { id: "artifacts", label: "Artifacts", icon: "boxes" },
  { id: "approvals", label: "Approvals", icon: "shield-check" },
  { id: "configuration", label: "Configuration", icon: "settings" },
] as const;

export type DeployTab = (typeof deployTabs)[number]["id"];

export const environments = [
  {
    id: "development",
    name: "Development",
    version: "v2.2.1",
    status: "healthy" as const,
    uptime: "99.9%",
    url: "dev.customer-portal.northwind.io",
    region: "eu-west-1",
    instances: 2,
    cpu: 18,
    memory: 42,
  },
  {
    id: "staging",
    name: "Staging",
    version: "v2.2.1",
    status: "healthy" as const,
    uptime: "99.8%",
    url: "staging.customer-portal.northwind.io",
    region: "eu-west-1",
    instances: 4,
    cpu: 34,
    memory: 58,
  },
  {
    id: "production",
    name: "Production",
    version: "v2.1.3",
    status: "healthy" as const,
    uptime: "99.95%",
    url: "customer-portal.northwind.io",
    region: "eu-west-1 · eu-central-1",
    instances: 12,
    cpu: 46,
    memory: 63,
  },
];

export const deploymentKpis = [
  {
    id: "total",
    label: "Total Deployments",
    value: "28",
    delta: "+40%",
    suffix: "vs. last 30 days",
    trend: "up" as const,
    good: true,
    tone: "brand" as const,
    icon: "rocket",
  },
  {
    id: "success",
    label: "Successful",
    value: "26",
    delta: "92.9% success rate",
    suffix: "",
    trend: "up" as const,
    good: true,
    tone: "success" as const,
    icon: "check-circle",
  },
  {
    id: "failed",
    label: "Failed",
    value: "2",
    delta: "7.1% failure rate",
    suffix: "",
    trend: "down" as const,
    good: false,
    tone: "danger" as const,
    icon: "x",
  },
  {
    id: "time",
    label: "Avg. Deploy Time",
    value: "8m 24s",
    delta: "-22%",
    suffix: "vs. last 30 days",
    trend: "down" as const,
    good: true,
    tone: "warn" as const,
    icon: "clock",
  },
];

export const releaseFlow = [
  {
    id: "build",
    label: "Build",
    icon: "code",
    state: "complete" as const,
    detail: "Completed",
  },
  {
    id: "test",
    label: "Test",
    icon: "flask",
    state: "complete" as const,
    detail: "Completed",
  },
  {
    id: "approval",
    label: "Approval",
    icon: "shield-check",
    state: "approved" as const,
    detail: "Approved",
  },
  {
    id: "deploy",
    label: "Deploy",
    icon: "rocket",
    state: "active" as const,
    detail: "In Progress",
  },
  {
    id: "monitor",
    label: "Monitor",
    icon: "activity",
    state: "pending" as const,
    detail: "Pending",
  },
];

export const initialDeployments: DeploymentRow[] = [
  {
    id: "RLS-054",
    version: "v2.2.1",
    environment: "Production",
    status: "in-progress",
    deployedAt: "Today, 11:20 AM",
    actor: "A. Rao",
    commit: "9f3c2d1",
    digest: "sha256:9f3c…2d14",
  },
  {
    id: "RLS-053",
    version: "v2.2.1",
    environment: "Staging",
    status: "success",
    deployedAt: "Today, 10:42 AM",
    actor: "S. Kumar",
    commit: "b71e40a",
    digest: "sha256:7ab2…c4e0",
  },
  {
    id: "RLS-052",
    version: "v2.1.3",
    environment: "Production",
    status: "success",
    deployedAt: "Yesterday, 8:14 PM",
    actor: "A. Rao",
    commit: "5b6a9f1",
    digest: "sha256:3f0c…8d21",
  },
  {
    id: "RLS-051",
    version: "v2.1.3",
    environment: "Staging",
    status: "success",
    deployedAt: "Yesterday, 6:37 PM",
    actor: "D. Chen",
    commit: "af10b62",
    digest: "sha256:5b6a…9f13",
  },
  {
    id: "RLS-050",
    version: "v2.1.2",
    environment: "Development",
    status: "failed",
    deployedAt: "Jan 15, 4:02 PM",
    actor: "P. Mehta",
    commit: "0c4d2e8",
    digest: "sha256:0c4d…2e88",
  },
  {
    id: "RLS-049",
    version: "v2.1.2",
    environment: "Staging",
    status: "success",
    deployedAt: "Jan 15, 2:18 PM",
    actor: "S. Kumar",
    commit: "1de77b9",
    digest: "sha256:1de7…7b90",
  },
  {
    id: "RLS-048",
    version: "v2.1.1",
    environment: "Production",
    status: "success",
    deployedAt: "Jan 14, 9:41 AM",
    actor: "A. Rao",
    commit: "44ac9e7",
    digest: "sha256:44ac…9e72",
  },
  {
    id: "RLS-047",
    version: "v2.1.1",
    environment: "Development",
    status: "failed",
    deployedAt: "Jan 13, 5:06 PM",
    actor: "P. Mehta",
    commit: "c02f815",
    digest: "sha256:c02f…8150",
  },
];

/** 30 daily buckets for the deployment activity chart (26 success + 2 failed). */
export const activityData: {
  day: string;
  success: number;
  failed: number;
  running: number;
}[] = [
  { day: "Jan 1", success: 1, failed: 0, running: 0 },
  { day: "Jan 2", success: 0, failed: 0, running: 0 },
  { day: "Jan 3", success: 1, failed: 0, running: 0 },
  { day: "Jan 4", success: 0, failed: 0, running: 0 },
  { day: "Jan 5", success: 2, failed: 0, running: 0 },
  { day: "Jan 6", success: 1, failed: 1, running: 0 },
  { day: "Jan 7", success: 2, failed: 0, running: 0 },
  { day: "Jan 8", success: 0, failed: 0, running: 0 },
  { day: "Jan 9", success: 1, failed: 0, running: 1 },
  { day: "Jan 10", success: 1, failed: 0, running: 0 },
  { day: "Jan 11", success: 0, failed: 0, running: 0 },
  { day: "Jan 12", success: 1, failed: 0, running: 0 },
  { day: "Jan 13", success: 0, failed: 0, running: 0 },
  { day: "Jan 14", success: 2, failed: 1, running: 0 },
  { day: "Jan 15", success: 1, failed: 0, running: 0 },
  { day: "Jan 16", success: 0, failed: 0, running: 0 },
  { day: "Jan 17", success: 1, failed: 0, running: 0 },
  { day: "Jan 18", success: 1, failed: 0, running: 0 },
  { day: "Jan 19", success: 0, failed: 0, running: 0 },
  { day: "Jan 20", success: 1, failed: 0, running: 0 },
  { day: "Jan 21", success: 0, failed: 0, running: 0 },
  { day: "Jan 22", success: 2, failed: 0, running: 0 },
  { day: "Jan 23", success: 1, failed: 0, running: 0 },
  { day: "Jan 24", success: 2, failed: 0, running: 0 },
  { day: "Jan 25", success: 0, failed: 0, running: 1 },
  { day: "Jan 26", success: 1, failed: 0, running: 0 },
  { day: "Jan 27", success: 1, failed: 0, running: 0 },
  { day: "Jan 28", success: 2, failed: 0, running: 0 },
  { day: "Jan 29", success: 1, failed: 0, running: 0 },
  { day: "Jan 30", success: 0, failed: 0, running: 0 },
];

export const quickActions = [
  { id: "create", label: "Create Release", icon: "plus" },
  { id: "deploy", label: "Deploy to Environment", icon: "play" },
  { id: "manage", label: "Manage Environments", icon: "layers" },
  { id: "approvals", label: "View Approvals", icon: "shield" },
  { id: "settings", label: "Deployment Settings", icon: "settings" },
];

export const releasePipeline = [
  {
    id: "source",
    label: "Source",
    icon: "git-branch",
    state: "complete" as const,
    time: "0m 12s",
    detail: "main · 9f3c2d1",
  },
  {
    id: "build",
    label: "Build",
    icon: "hammer",
    state: "complete" as const,
    time: "6m 11s",
    detail: "3 artifacts",
  },
  {
    id: "test",
    label: "Test",
    icon: "flask",
    state: "complete" as const,
    time: "2m 44s",
    detail: "186 passed",
  },
  {
    id: "approval",
    label: "G3 / G4 Approval",
    icon: "shield-check",
    state: "complete" as const,
    time: "1h 02m",
    detail: "2 approvals",
  },
  {
    id: "deploy",
    label: "Deploy",
    icon: "rocket",
    state: "active" as const,
    time: "8m 24s",
    detail: "12 instances",
  },
  {
    id: "verify",
    label: "Verify",
    icon: "activity",
    state: "pending" as const,
    time: "—",
    detail: "Smoke tests",
  },
];

export const artifacts = [
  {
    id: "ART-1204",
    name: "customer-portal-2.2.1.tar.gz",
    release: "RLS-054",
    size: "48.2 MB",
    digest: "sha256:9f3c…2d14",
    created: "Today, 11:16 AM",
    signed: true,
    kind: "archive" as const,
  },
  {
    id: "ART-1203",
    name: "portal-api-2.2.1.docker",
    release: "RLS-054",
    size: "186 MB",
    digest: "sha256:7ab2…c4e0",
    created: "Today, 11:12 AM",
    signed: true,
    kind: "container" as const,
  },
  {
    id: "ART-1202",
    name: "sbom.cdx.json",
    release: "RLS-054",
    size: "1.4 MB",
    digest: "sha256:3f0c…8d21",
    created: "Today, 11:10 AM",
    signed: true,
    kind: "sbom" as const,
  },
  {
    id: "ART-1201",
    name: "customer-portal-2.1.3.tar.gz",
    release: "RLS-052",
    size: "47.6 MB",
    digest: "sha256:5b6a…9f13",
    created: "Yesterday, 8:09 PM",
    signed: true,
    kind: "archive" as const,
  },
  {
    id: "ART-1200",
    name: "portal-api-2.1.3.docker",
    release: "RLS-052",
    size: "181 MB",
    digest: "sha256:0c4d…2e88",
    created: "Yesterday, 8:05 PM",
    signed: true,
    kind: "container" as const,
  },
  {
    id: "ART-1199",
    name: "release-notes-v2.1.3.md",
    release: "RLS-052",
    size: "38 KB",
    digest: "sha256:af10…b62d",
    created: "Yesterday, 8:02 PM",
    signed: false,
    kind: "doc" as const,
  },
];

export const approvals = [
  {
    id: "APR-221",
    release: "RLS-054",
    gate: "G4 · Release authorisation",
    environment: "Production",
    status: "approved" as const,
    requested: "Today, 10:02 AM",
    approver: "M. Roy",
    digest: "sha256:9f3c…2d14",
  },
  {
    id: "APR-220",
    release: "RLS-054",
    gate: "G3 · UAT sign-off",
    environment: "Production",
    status: "approved" as const,
    requested: "Today, 9:48 AM",
    approver: "L. Thomas",
    digest: "sha256:9f3c…2d14",
  },
  {
    id: "APR-219",
    release: "RLS-053",
    gate: "Staging promotion",
    environment: "Staging",
    status: "approved" as const,
    requested: "Today, 10:30 AM",
    approver: "A. Rao",
    digest: "sha256:7ab2…c4e0",
  },
  {
    id: "APR-218",
    release: "RLS-050",
    gate: "G4 · Release authorisation",
    environment: "Development",
    status: "rejected" as const,
    requested: "Jan 15, 3:40 PM",
    approver: "M. Roy",
    digest: "sha256:0c4d…2e88",
  },
];

export const settingsGroups = [
  {
    title: "Environments",
    icon: "layers",
    rows: [
      ["Development", "Auto-deploy on merge · 2 instances"],
      ["Staging", "Auto-deploy after G2 · 4 instances"],
      ["Production", "Manual G4 approval · 12 instances"],
    ],
  },
  {
    title: "Promotion policy",
    icon: "shield-check",
    rows: [
      ["Required approvals", "G3 and G4 · two distinct approvers"],
      ["Artifact immutability", "Digest pinned · no rebuild on promote"],
      ["Rollback window", "Keep last 5 releases per environment"],
    ],
  },
  {
    title: "Observability",
    icon: "activity",
    rows: [
      ["Health checks", "Every 15s · 3 failures triggers rollback"],
      ["Smoke suite", "12 critical journeys after each deploy"],
      ["Alerting", "PagerDuty for production failures"],
    ],
  },
];

export const rollbackHistory = [
  { release: "RLS-044", environment: "Production", reason: "5xx spike after deploy", time: "Jan 8, 3:12 PM", duration: "1m 40s" },
  { release: "RLS-031", environment: "Production", reason: "Migration lock timeout", time: "Dec 21, 11:04 AM", duration: "2m 05s" },
];
