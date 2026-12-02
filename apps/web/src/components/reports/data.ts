export type ReportTab =
  | "overview"
  | "delivery"
  | "requirements"
  | "quality"
  | "cost"
  | "agents"
  | "releases";

export type ReleaseStatus = "successful" | "failed" | "in-progress";

export type Release = {
  id: string;
  version: string;
  scope: string;
  environment: "Production" | "Staging" | "Development";
  status: ReleaseStatus;
  deployedAt: string;
  cost: number;
};

export const reportTabs: { id: ReportTab; label: string; icon?: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "delivery", label: "Delivery", icon: "rocket" },
  { id: "requirements", label: "Requirements" },
  { id: "quality", label: "Quality" },
  { id: "cost", label: "Cost & Usage", icon: "coins" },
  { id: "agents", label: "Agents", icon: "bot" },
  { id: "releases", label: "Releases", icon: "shield-check" },
];

export const projects = [
  { value: "customer-portal", label: "Customer Portal Revamp" },
  { value: "loan-origination", label: "Loan Origination Platform" },
  { value: "claims-engine", label: "Claims Decisioning Engine" },
  { value: "payments-hub", label: "Payments Hub Migration" },
];

export const releases = [
  { value: "all", label: "All Releases" },
  { value: "v2.2.1", label: "v2.2.1" },
  { value: "v2.1.3", label: "v2.1.3" },
  { value: "v2.1.2", label: "v2.1.2" },
  { value: "v2.0.0", label: "v2.0.0" },
];

export const environments = [
  { value: "all", label: "All Environments" },
  { value: "production", label: "Production" },
  { value: "staging", label: "Staging" },
  { value: "development", label: "Development" },
];

export const timeRanges = [
  { value: "7", label: "Last 7 Days" },
  { value: "30", label: "Last 30 Days" },
  { value: "90", label: "Last 90 Days" },
  { value: "release", label: "Since Last Release" },
];

export const kpis = [
  {
    id: "releases",
    label: "Releases Delivered",
    value: "6",
    delta: "+50%",
    suffix: "vs. prior 30 days",
    trend: "up" as const,
    good: true,
    tone: "brand" as const,
    icon: "clipboard-check",
    sheetKey: "releases",
  },
  {
    id: "requirements",
    label: "Requirements Completed",
    value: "128",
    delta: "+28%",
    suffix: "",
    trend: "up" as const,
    good: true,
    tone: "brand" as const,
    icon: "target",
    sheetKey: "requirements",
  },
  {
    id: "build",
    label: "Build Success Rate",
    value: "96.8%",
    delta: "+2.1 pp",
    suffix: "",
    trend: "up" as const,
    good: true,
    tone: "success" as const,
    icon: "code",
    sheetKey: "builds",
  },
  {
    id: "deploy",
    label: "Deployment Success Rate",
    value: "95.2%",
    delta: "+3.4 pp",
    suffix: "",
    trend: "up" as const,
    good: true,
    tone: "success" as const,
    icon: "rocket",
    sheetKey: "deployments",
  },
  {
    id: "cost",
    label: "Total Cost",
    value: "$4,320",
    delta: "-12%",
    suffix: "vs. prior 30 days",
    trend: "down" as const,
    good: true,
    tone: "brand" as const,
    icon: "coins",
    sheetKey: "costs",
  },
];

export const sdlcProgress = [
  { label: "Completed", value: 78, tone: "success" as const },
  { label: "In Progress", value: 12, tone: "brand" as const },
  { label: "Blocked", value: 5, tone: "warn" as const },
  { label: "Not Started", value: 5, tone: "muted" as const },
];

export const velocity = [
  { label: "W1", value: 28 },
  { label: "W2", value: 40 },
  { label: "W3", value: 34 },
  { label: "W4", value: 58 },
  { label: "W5", value: 64 },
];

export const costByPhase = [
  { label: "Requirements", short: "Req.", value: 620 },
  { label: "Design", short: "Design", value: 980 },
  { label: "Development", short: "Dev.", value: 1420 },
  { label: "Testing", short: "Test", value: 820 },
  { label: "Deployment", short: "Deploy", value: 480 },
];

export const recentReleases: Release[] = [
  {
    id: "RLS-054",
    version: "v2.2.1",
    scope: "Feature bundle (8 reqs)",
    environment: "Production",
    status: "successful",
    deployedAt: "Today, 11:20 AM",
    cost: 720,
  },
  {
    id: "RLS-053",
    version: "v2.2.1",
    scope: "UI updates & fixes (5 reqs)",
    environment: "Staging",
    status: "successful",
    deployedAt: "Today, 10:42 AM",
    cost: 540,
  },
  {
    id: "RLS-052",
    version: "v2.1.3",
    scope: "API enhancements (7 reqs)",
    environment: "Production",
    status: "successful",
    deployedAt: "Yesterday, 8:14 PM",
    cost: 860,
  },
  {
    id: "RLS-051",
    version: "v2.1.3",
    scope: "Test automation (4 reqs)",
    environment: "Staging",
    status: "successful",
    deployedAt: "Yesterday, 6:37 PM",
    cost: 610,
  },
  {
    id: "RLS-050",
    version: "v2.1.2",
    scope: "Security & bug fixes (6 reqs)",
    environment: "Development",
    status: "failed",
    deployedAt: "Jan 15, 4:02 PM",
    cost: 320,
  },
];

export const quickReports = [
  {
    id: "release-summary",
    title: "Release Summary Report",
    detail: "Delivery, quality and cost per release",
    icon: "file-text",
  },
  {
    id: "traceability",
    title: "Requirement Traceability Report",
    detail: "Requirement, development and test coverage",
    icon: "link",
  },
  {
    id: "agent-performance",
    title: "Agent Performance Report",
    detail: "Agent usage, success rate and execution time",
    icon: "bot",
  },
  {
    id: "cost-resource",
    title: "Cost & Resource Report",
    detail: "Token, compute and tool usage by phase",
    icon: "coins",
  },
];

export const deliveryRows = [
  { week: "W1", releases: 1, requirements: 18, leadTime: "6.4 days", acceptance: "94%", rework: "6%" },
  { week: "W2", releases: 1, requirements: 24, leadTime: "5.8 days", acceptance: "96%", rework: "4%" },
  { week: "W3", releases: 1, requirements: 21, leadTime: "5.1 days", acceptance: "95%", rework: "5%" },
  { week: "W4", releases: 2, requirements: 34, leadTime: "4.6 days", acceptance: "97%", rework: "3%" },
  { week: "W5", releases: 1, requirements: 31, leadTime: "4.2 days", acceptance: "98%", rework: "2%" },
];

export const requirementRows = [
  { phase: "Requirements", total: 61, approved: 52, verified: 48, coverage: 87 },
  { phase: "Architecture", total: 41, approved: 39, verified: 37, coverage: 92 },
  { phase: "Design", total: 38, approved: 36, verified: 33, coverage: 88 },
  { phase: "Development", total: 128, approved: 121, verified: 116, coverage: 94 },
  { phase: "Testing", total: 214, approved: 206, verified: 198, coverage: 96 },
  { phase: "Deployment", total: 26, approved: 25, verified: 24, coverage: 92 },
];

export const qualityRows = [
  { gate: "Unit coverage", target: "80%", actual: "84%", passed: true },
  { gate: "Integration coverage", target: "70%", actual: "76%", passed: true },
  { gate: "Type coverage", target: "95%", actual: "96%", passed: true },
  { gate: "Accessibility (WCAG 2.2 AA)", target: "100%", actual: "100%", passed: true },
  { gate: "Performance budget", target: "1.5s p95", actual: "1.9s p95", passed: false },
  { gate: "Open defects (P1/P2)", target: "0", actual: "1", passed: false },
  { gate: "Security findings (critical)", target: "0", actual: "0", passed: true },
];

export const agentRows = [
  { agent: "Development Agent", runs: 412, success: 97, tokens: "4.2M", time: "184h", cost: 1680 },
  { agent: "Quality Agent", runs: 268, success: 95, tokens: "2.1M", time: "96h", cost: 740 },
  { agent: "Security Agent", runs: 190, success: 99, tokens: "0.9M", time: "41h", cost: 380 },
  { agent: "Architecture Agent", runs: 96, success: 98, tokens: "1.4M", time: "52h", cost: 620 },
  { agent: "Business Analysis Agent", runs: 148, success: 96, tokens: "0.8M", time: "38h", cost: 310 },
  { agent: "DevOps Agent", runs: 87, success: 93, tokens: "0.4M", time: "22h", cost: 590 },
];

export const costBreakdown = [
  { label: "Model tokens", value: 2480, tone: "brand" as const },
  { label: "Compute & runners", value: 940, tone: "success" as const },
  { label: "Cloud environments", value: 620, tone: "warn" as const },
  { label: "Human review", value: 280, tone: "muted" as const },
];

export const coverageRows = [
  { label: "REQ-001 · Secure authentication", tests: 18, passed: 18, status: "Verified" },
  { label: "REQ-002 · Password reset", tests: 12, passed: 12, status: "Verified" },
  { label: "REQ-004 · Concurrent sessions", tests: 9, passed: 9, status: "Verified" },
  { label: "REQ-017 · Page load under 1.5s", tests: 6, passed: 4, status: "At risk" },
  { label: "REQ-031 · Cart persists", tests: 11, passed: 11, status: "Verified" },
  { label: "REQ-048 · Cookie retention", tests: 5, passed: 5, status: "Verified" },
];

export const scheduleOptions = [
  { value: "daily", label: "Daily at 08:00" },
  { value: "weekly", label: "Weekly (Monday 08:00)" },
  { value: "release", label: "On every release" },
  { value: "monthly", label: "Monthly (1st, 08:00)" },
];

export const exportFormats = [
  { value: "pdf", label: "PDF", detail: "Formatted pack for approval" },
  { value: "csv", label: "CSV", detail: "Raw rows for analysis" },
  { value: "json", label: "JSON", detail: "API-shaped payload" },
];

export const releasesByEnv = [
  { env: "Production", count: 3, success: 3 },
  { env: "Staging", count: 2, success: 2 },
  { env: "Development", count: 1, success: 0 },
];
