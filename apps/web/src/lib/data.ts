import type {
  AgentEvent,
  Approval,
  CostPoint,
  Environment,
  Kpi,
  Metric,
  PipelineStage,
  Project,
  SecurityFinding,
} from "./types";

export const org = {
  name: "Northwind Labs",
  plan: "Enterprise",
  user: { name: "Anurag Rao", role: "Platform Administrator", initials: "AR" },
};

export const kpis: Kpi[] = [
  {
    id: "active-projects",
    label: "Active Projects",
    value: "24",
    delta: "+14%",
    trend: "up",
    good: true,
    series: [12, 14, 13, 16, 15, 18, 17, 19, 21, 20, 22, 24],
  },
  {
    id: "running-workflows",
    label: "Running Workflows",
    value: "8",
    delta: "+33%",
    trend: "up",
    good: true,
    series: [2, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 8],
  },
  {
    id: "pending-approvals",
    label: "Pending Approvals",
    value: "12",
    delta: "+20%",
    trend: "up",
    good: false,
    series: [6, 8, 7, 9, 8, 10, 9, 11, 10, 12, 11, 12],
  },
  {
    id: "success-rate",
    label: "Success Rate",
    value: "97.4%",
    delta: "+1.8 pp",
    trend: "up",
    good: true,
    series: [92, 93, 92.5, 94, 93.5, 95, 94.8, 96, 95.6, 96.8, 97, 97.4],
  },
  {
    id: "ai-cost",
    label: "Monthly AI Cost",
    value: "$4,892",
    delta: "-12%",
    trend: "down",
    good: true,
    series: [6200, 6000, 6100, 5800, 5900, 5600, 5700, 5400, 5300, 5100, 5000, 4892],
  },
  {
    id: "deployments",
    label: "Deployments This Month",
    value: "36",
    delta: "+50%",
    trend: "up",
    good: true,
    series: [12, 15, 14, 18, 17, 21, 20, 24, 26, 29, 32, 36],
  },
];

export const pipeline = {
  runId: "CPR-4827",
  project: "Customer Portal Revamp",
  status: "Running" as const,
  elapsed: "42m 18s",
  overall: 64,
  stages: [
    {
      id: "brd",
      label: "BRD Ingestion",
      icon: "file-text",
      status: "done",
      detail: "2m 14s",
    },
    {
      id: "requirements",
      label: "Requirement Mapping",
      icon: "list-checks",
      status: "done",
      detail: "4m 37s",
    },
    {
      id: "architecture",
      label: "Architecture",
      icon: "network",
      status: "done",
      detail: "6m 21s",
    },
    {
      id: "build",
      label: "Build",
      icon: "code",
      status: "done",
      detail: "9m 03s",
    },
    {
      id: "test",
      label: "Test",
      icon: "flask",
      status: "running",
      detail: "Running · 66%",
    },
    {
      id: "security",
      label: "Security",
      icon: "shield",
      status: "queued",
      detail: "Queued",
    },
    {
      id: "staging",
      label: "Staging",
      icon: "layers",
      status: "queued",
      detail: "Queued",
    },
    {
      id: "production",
      label: "Production",
      icon: "rocket",
      status: "queued",
      detail: "Queued",
    },
  ] satisfies PipelineStage[],
};

export const pipelineStats = [
  { id: "req", icon: "list-checks", value: "128", label: "Requirements mapped" },
  { id: "mod", icon: "boxes", value: "24", label: "Modules generated" },
  { id: "test", icon: "flask", value: "312", label: "Test cases · 98% pass" },
  { id: "dep", icon: "rocket", value: "1", label: "Deployment · staging" },
];

export const agentEvents: AgentEvent[] = [
  {
    id: "ev-1",
    time: "10:42 AM",
    agent: "Requirements Agent",
    icon: "file-text",
    message: "Extracted 28 requirements from BRD (v2.1)",
    status: "done",
  },
  {
    id: "ev-2",
    time: "10:48 AM",
    agent: "Architect Agent",
    icon: "network",
    message: "Generated system design & module breakdown",
    status: "done",
  },
  {
    id: "ev-3",
    time: "10:57 AM",
    agent: "Build Agent",
    icon: "code",
    message: "Implemented 12 modules and triggered build #7421",
    status: "done",
  },
  {
    id: "ev-4",
    time: "11:04 AM",
    agent: "QA Agent",
    icon: "flask",
    message: "Executing 186 test cases (68% complete)",
    status: "running",
    meta: "126 / 186",
  },
  {
    id: "ev-5",
    time: "—",
    agent: "DevOps Agent",
    icon: "rocket",
    message: "Preparing staging deployment artifacts",
    status: "queued",
  },
];

export const projects: Project[] = [
  {
    id: "p-1",
    name: "Customer Portal Revamp",
    slug: "customer-portal",
    meta: "B2B → Production (v2.1)",
    status: "running",
    progress: 64,
    owner: { initials: "AR", name: "A. Rao" },
    updated: "11:04 AM",
  },
  {
    id: "p-2",
    name: "Loan Origination Platform",
    slug: "loan-origination",
    meta: "B2B → Production (v1.6)",
    status: "approval",
    progress: 92,
    owner: { initials: "SK", name: "S. Kapoor" },
    updated: "10:37 AM",
  },
  {
    id: "p-3",
    name: "Claims Automation",
    slug: "claims-automation",
    meta: "B2B → Production (v1.4)",
    status: "running",
    progress: 47,
    owner: { initials: "PM", name: "P. Mehta" },
    updated: "10:21 AM",
  },
  {
    id: "p-4",
    name: "Partner Onboarding",
    slug: "partner-onboarding",
    meta: "B2B → Production (v1.3)",
    status: "at-risk",
    progress: 38,
    owner: { initials: "DC", name: "D. Chawla" },
    updated: "9:56 AM",
  },
  {
    id: "p-5",
    name: "Mobile App Modernization",
    slug: "mobile-modernization",
    meta: "B2B → Production (v1.2)",
    status: "completed",
    progress: 100,
    owner: { initials: "NG", name: "N. Gupta" },
    updated: "Yesterday, 6:14 PM",
  },
  {
    id: "p-6",
    name: "Data Platform Upgrade",
    slug: "data-platform",
    meta: "B2B → Production (v0.8)",
    status: "completed",
    progress: 100,
    owner: { initials: "RS", name: "R. Sharma" },
    updated: "Yesterday, 4:02 PM",
  },
];

export const approvals: Approval[] = [
  {
    id: "ap-1",
    title: "Architecture Design – Customer Portal",
    project: "Customer Portal Revamp",
    priority: "High",
    digest: "sha256:9f2c…a41b",
    age: "18m",
  },
  {
    id: "ap-2",
    title: "Production Deployment – LOP v1.6",
    project: "Loan Origination Platform",
    priority: "High",
    digest: "sha256:7bd0…c92e",
    age: "1h",
  },
  {
    id: "ap-3",
    title: "Staging Release – Claims Automation",
    project: "Claims Automation",
    priority: "Medium",
    digest: "sha256:31ae…8d07",
    age: "3h",
  },
];

export const environments: Environment[] = [
  {
    id: "dev",
    name: "Development",
    status: "healthy",
    version: "v2.2.0",
    uptime: "99.9%",
  },
  {
    id: "staging",
    name: "Staging",
    status: "healthy",
    version: "v2.1.4",
    uptime: "99.9%",
  },
  {
    id: "production",
    name: "Production",
    status: "healthy",
    version: "v2.1.3",
    uptime: "99.97%",
  },
];

export const costSeries: CostPoint[] = [
  3.2, 3.6, 3.1, 3.9, 4.4, 4.1, 4.8, 5.2, 4.9, 5.6, 6.1, 5.8, 6.4, 6.9,
  6.2, 6.8, 7.4, 7.1, 7.9, 8.4, 8.9, 12.8, 10.8, 10.2, 10.9, 11.4, 11.1,
  11.6, 11.2, 10.9,
].map((value, index) => ({
  label: `Jan ${index + 1}`,
  value,
}));

export const costSummary = {
  tokens: "352.4M",
  tokensDelta: "+27%",
  cost: 4892,
  costDelta: "-12%",
  peak: { label: "Jan 22", value: "12.8M tokens" },
};

export const coverage: Metric = {
  id: "coverage",
  label: "Requirement Coverage",
  value: 98,
  caption: "312 of 318 mapped",
  delta: "+2 pp",
};

export const passRate: Metric = {
  id: "pass-rate",
  label: "Test Pass Rate",
  value: 96.8,
  caption: "1,450 of 1,498",
  delta: "+1.9 pp",
};

export const securityFindings: SecurityFinding[] = [
  { severity: "Critical", count: 0, tone: "success" },
  { severity: "High", count: 2, tone: "danger" },
  { severity: "Medium", count: 5, tone: "warn" },
  { severity: "Low", count: 11, tone: "info" },
];
