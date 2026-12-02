export type WorkflowStatus = "running" | "completed" | "draft" | "failed";

export type Workflow = {
  id: string;
  name: string;
  description: string;
  type: string;
  version: string;
  lastRun: string;
  status: WorkflowStatus;
  successRate: number | null;
  icon: string;
};

export type Execution = {
  id: string;
  workflow: string;
  status: Exclude<WorkflowStatus, "draft">;
  started: string;
  duration: string;
  cost: string;
};

export type Template = {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  featured?: boolean;
};

export type TemplateCategory =
  | "All"
  | "Full Lifecycle"
  | "Frontend"
  | "Backend"
  | "Migration"
  | "Quality"
  | "Custom";

export type KpiTone = "brand" | "success" | "violet" | "warn" | "accent";

export type WorkflowKpi = {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down";
  caption: string;
  series: number[];
  tone: KpiTone;
  icon: string;
};

export const statusMeta: Record<
  WorkflowStatus,
  { label: string; tone: "success" | "danger" | "neutral" | "brand" }
> = {
  running: { label: "Running", tone: "success" },
  completed: { label: "Completed", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  draft: { label: "Draft", tone: "neutral" },
};

export const initialWorkflows: Workflow[] = [
  {
    id: "wf-1",
    name: "End-to-End SDLC Pipeline",
    description: "BRD → Architecture → Build → Test → Deploy",
    type: "Full SDLC",
    version: "v2.1.0",
    lastRun: "Today, 11:24 AM",
    status: "running",
    successRate: 97.4,
    icon: "workflow",
  },
  {
    id: "wf-2",
    name: "Customer Portal – Build & Deploy",
    description: "Requirements → Dev → QA → Production",
    type: "Web App",
    version: "v1.3.2",
    lastRun: "Today, 09:47 AM",
    status: "completed",
    successRate: 100,
    icon: "monitor",
  },
  {
    id: "wf-3",
    name: "Claims Automation",
    description: "BRD → Microservices → Test → Deploy",
    type: "Microservices",
    version: "v1.4.0",
    lastRun: "Yesterday, 06:18 PM",
    status: "completed",
    successRate: 95.8,
    icon: "boxes",
  },
  {
    id: "wf-4",
    name: "Legacy Modernization",
    description: "Code Analysis → Refactor → Test → Deploy",
    type: "Migration",
    version: "v1.0.0",
    lastRun: "Jan 28, 03:12 PM",
    status: "draft",
    successRate: null,
    icon: "refresh",
  },
  {
    id: "wf-5",
    name: "Automated Defect Resolution",
    description: "Identify → Fix → Test → Verify",
    type: "Quality",
    version: "v0.9.0",
    lastRun: "—",
    status: "draft",
    successRate: null,
    icon: "flask",
  },
  {
    id: "wf-6",
    name: "Partner Onboarding",
    description: "Application → Verification → Activation",
    type: "Web App",
    version: "v1.1.0",
    lastRun: "Jan 29, 01:38 PM",
    status: "completed",
    successRate: 94.2,
    icon: "users",
  },
  {
    id: "wf-7",
    name: "Data Platform Migration",
    description: "Schema mapping → Backfill → Validate",
    type: "Data",
    version: "v2.0.2",
    lastRun: "Jan 29, 11:02 AM",
    status: "completed",
    successRate: 98.1,
    icon: "database",
  },
  {
    id: "wf-8",
    name: "Payments Gateway",
    description: "BRD → Services → Compliance → Deploy",
    type: "Backend",
    version: "v1.6.0",
    lastRun: "Today, 10:51 AM",
    status: "running",
    successRate: 96.5,
    icon: "circle-dollar",
  },
  {
    id: "wf-9",
    name: "Mobile Modernization",
    description: "Audit → React Native → TestFlight",
    type: "Mobile",
    version: "v1.2.4",
    lastRun: "Jan 28, 09:16 AM",
    status: "completed",
    successRate: 92.7,
    icon: "smartphone",
  },
  {
    id: "wf-10",
    name: "Identity & Access",
    description: "SSO → RBAC → Pen-test → Release",
    type: "Backend",
    version: "v3.0.1",
    lastRun: "Jan 27, 04:44 PM",
    status: "completed",
    successRate: 99.2,
    icon: "shield",
  },
  {
    id: "wf-11",
    name: "Notifications Service",
    description: "Templates → Channels → Delivery tests",
    type: "Backend",
    version: "v1.0.7",
    lastRun: "Today, 08:12 AM",
    status: "running",
    successRate: 97,
    icon: "bell",
  },
  {
    id: "wf-12",
    name: "Finance Reporting",
    description: "Warehouse → Models → Scheduled reports",
    type: "Data",
    version: "v2.3.0",
    lastRun: "Jan 26, 05:30 PM",
    status: "completed",
    successRate: 95.4,
    icon: "bar-chart",
  },
  {
    id: "wf-13",
    name: "Vendor Portal",
    description: "Supplier onboarding and self-service",
    type: "Web App",
    version: "v0.4.0",
    lastRun: "—",
    status: "draft",
    successRate: null,
    icon: "globe",
  },
  {
    id: "wf-14",
    name: "API Gateway Hardening",
    description: "Schema review → Rate limits → Deploy",
    type: "Backend",
    version: "v1.8.2",
    lastRun: "Jan 25, 02:08 PM",
    status: "completed",
    successRate: 98.8,
    icon: "server",
  },
  {
    id: "wf-15",
    name: "CRM Integration",
    description: "Field mapping → Sync jobs → Reconcile",
    type: "Integration",
    version: "v1.5.0",
    lastRun: "Today, 07:36 AM",
    status: "running",
    successRate: 91.3,
    icon: "link",
  },
  {
    id: "wf-16",
    name: "Release Automation",
    description: "Versioning → Changelog → Production",
    type: "DevOps",
    version: "v2.4.1",
    lastRun: "Jan 24, 11:20 AM",
    status: "completed",
    successRate: 99.5,
    icon: "rocket",
  },
  {
    id: "wf-17",
    name: "Accessibility Remediation",
    description: "WCAG audit → Fixes → Regression",
    type: "Quality",
    version: "v0.2.0",
    lastRun: "—",
    status: "draft",
    successRate: null,
    icon: "eye",
  },
  {
    id: "wf-18",
    name: "Cloud Cost Optimizer",
    description: "Usage scan → Right-sizing → Apply",
    type: "Platform",
    version: "v0.6.0",
    lastRun: "—",
    status: "draft",
    successRate: null,
    icon: "cloud",
  },
];

export const initialExecutions: Execution[] = [
  {
    id: "RUN-4830",
    started: "Today, 10:51 AM",
    workflow: "Payments Gateway",
    status: "running",
    duration: "12m 04s",
    cost: "$3.18",
  },
  {
    id: "RUN-4829",
    started: "Today, 08:12 AM",
    workflow: "Notifications Service",
    status: "running",
    duration: "1h 08m",
    cost: "$8.42",
  },
  {
    id: "RUN-4828",
    started: "Today, 07:36 AM",
    workflow: "CRM Integration",
    status: "running",
    duration: "2h 16m",
    cost: "$11.06",
  },
  {
    id: "RUN-4827",
    started: "Today, 11:24 AM",
    workflow: "End-to-End SDLC Pipeline",
    status: "running",
    duration: "42m 18s",
    cost: "$12.48",
  },
  {
    id: "RUN-4826",
    started: "Today, 10:02 AM",
    workflow: "Customer Portal – Build & Deploy",
    status: "completed",
    duration: "1h 06m",
    cost: "$18.72",
  },
  {
    id: "RUN-4825",
    started: "Today, 08:58 AM",
    workflow: "Claims Automation",
    status: "completed",
    duration: "58m 24s",
    cost: "$9.36",
  },
  {
    id: "RUN-4824",
    started: "Yesterday, 06:42 PM",
    workflow: "Frontend Engineering",
    status: "failed",
    duration: "24m 11s",
    cost: "$4.21",
  },
  {
    id: "RUN-4823",
    started: "Yesterday, 04:15 PM",
    workflow: "Legacy Modernization",
    status: "completed",
    duration: "1h 34m",
    cost: "$21.08",
  },
  {
    id: "RUN-4822",
    started: "Yesterday, 02:20 PM",
    workflow: "Automated Defect Resolution",
    status: "completed",
    duration: "26m 05s",
    cost: "$5.62",
  },
  {
    id: "RUN-4821",
    started: "Jan 29, 05:48 PM",
    workflow: "Partner Onboarding",
    status: "failed",
    duration: "12m 48s",
    cost: "$3.14",
  },
  {
    id: "RUN-4820",
    started: "Jan 29, 03:10 PM",
    workflow: "Claims Automation",
    status: "completed",
    duration: "44m 51s",
    cost: "$8.90",
  },
];

export const workflowTemplates: Template[] = [
  {
    id: "tpl-sdlc",
    name: "Complete SDLC",
    description: "BRD to production deployment",
    category: "Full Lifecycle",
    icon: "layers",
    featured: true,
  },
  {
    id: "tpl-frontend",
    name: "Frontend Engineering",
    description: "UX design to frontend app",
    category: "Frontend",
    icon: "monitor",
  },
  {
    id: "tpl-backend",
    name: "Backend Engineering",
    description: "API design to backend services",
    category: "Backend",
    icon: "server",
  },
  {
    id: "tpl-legacy",
    name: "Legacy Modernization",
    description: "Modernize existing applications",
    category: "Migration",
    icon: "refresh",
  },
  {
    id: "tpl-testing",
    name: "Automated Testing",
    description: "Repository to comprehensive tests",
    category: "Quality",
    icon: "flask",
  },
  {
    id: "tpl-custom",
    name: "Custom Workflow",
    description: "Build your own agentic pipeline",
    category: "Custom",
    icon: "plus",
  },
];

export const templateCategories: TemplateCategory[] = [
  "All",
  "Full Lifecycle",
  "Frontend",
  "Backend",
  "Migration",
  "Quality",
  "Custom",
];

export const initialKpis: WorkflowKpi[] = [
  {
    id: "total",
    label: "Total Workflows",
    value: "18",
    delta: "+38%",
    trend: "up",
    caption: "vs last month",
    series: [4, 6, 5, 8, 7, 11, 9, 14, 16, 18],
    tone: "brand",
    icon: "workflow",
  },
  {
    id: "running",
    label: "Running",
    value: "4",
    delta: "+100%",
    trend: "up",
    caption: "vs last month",
    series: [1, 2, 1, 3, 2, 3, 2, 4, 3, 4],
    tone: "success",
    icon: "play",
  },
  {
    id: "published",
    label: "Published",
    value: "9",
    delta: "+29%",
    trend: "up",
    caption: "vs last month",
    series: [3, 4, 3, 5, 4, 6, 5, 7, 8, 9],
    tone: "violet",
    icon: "layers",
  },
  {
    id: "drafts",
    label: "Drafts",
    value: "5",
    delta: "-17%",
    trend: "down",
    caption: "vs last month",
    series: [7, 6, 7, 5, 6, 5, 4, 6, 5, 5],
    tone: "warn",
    icon: "file-text",
  },
  {
    id: "success",
    label: "Success Rate",
    value: "96.8%",
    delta: "+2.4 pp",
    trend: "up",
    caption: "vs last month",
    series: [88, 90, 89, 92, 91, 94, 93, 95, 96, 97],
    tone: "accent",
    icon: "check-circle",
  },
];

export type TrendRange = "7d" | "30d" | "90d";

export const trendData: Record<
  TrendRange,
  {
    success: number[];
    failed: number[];
    running: number[];
    ticks: { index: number; label: string }[];
    totals: { success: number; failed: number; running: number };
  }
> = {
  "7d": {
    success: [5, 8, 6, 10, 12, 7, 9],
    failed: [1, 0, 2, 1, 1, 0, 2],
    running: [0, 1, 1, 0, 1, 1, 0],
    ticks: [
      { index: 0, label: "Mon" },
      { index: 3, label: "Thu" },
      { index: 6, label: "Sun" },
    ],
    totals: { success: 57, failed: 7, running: 4 },
  },
  "30d": {
    success: [4, 6, 5, 9, 6, 11, 8, 12, 7, 10, 9, 13, 8, 14, 10],
    failed: [1, 2, 1, 2, 1, 3, 2, 2, 1, 2, 1, 3, 2, 2, 2],
    running: [0, 1, 0, 1, 1, 2, 1, 2, 1, 1, 0, 2, 1, 2, 1],
    ticks: [
      { index: 0, label: "Jan 1" },
      { index: 3, label: "Jan 8" },
      { index: 7, label: "Jan 15" },
      { index: 11, label: "Jan 22" },
      { index: 14, label: "Jan 29" },
    ],
    totals: { success: 138, failed: 6, running: 4 },
  },
  "90d": {
    success: [22, 28, 25, 33, 30, 38, 34, 41, 36, 44, 39, 46],
    failed: [2, 3, 2, 4, 3, 5, 4, 4, 3, 5, 4, 5],
    running: [1, 2, 1, 2, 2, 2, 1, 3, 2, 2, 1, 3],
    ticks: [
      { index: 0, label: "Nov" },
      { index: 5, label: "Dec" },
      { index: 11, label: "Jan" },
    ],
    totals: { success: 402, failed: 18, running: 9 },
  },
};

export type Version = {
  id: string;
  version: string;
  workflow: string;
  published: string;
  author: string;
  notes: string;
  current?: boolean;
};

export const workflowVersions: Version[] = [
  {
    id: "v-1",
    version: "v2.1.0",
    workflow: "End-to-End SDLC Pipeline",
    published: "Today, 11:04 AM",
    author: "A. Chatterjee",
    notes: "Parallel test shards, G4 summary packet",
    current: true,
  },
  {
    id: "v-2",
    version: "v2.0.3",
    workflow: "End-to-End SDLC Pipeline",
    published: "Jan 26, 04:22 PM",
    author: "S. Kapoor",
    notes: "Retry policy for flaky suites",
  },
  {
    id: "v-3",
    version: "v1.3.2",
    workflow: "Customer Portal – Build & Deploy",
    published: "Today, 09:12 AM",
    author: "P. Raman",
    notes: "Preview environments per pull request",
    current: true,
  },
  {
    id: "v-4",
    version: "v1.4.0",
    workflow: "Claims Automation",
    published: "Yesterday, 05:48 PM",
    author: "M. Bell",
    notes: "Service split for claims intake",
    current: true,
  },
  {
    id: "v-5",
    version: "v1.0.0",
    workflow: "Legacy Modernization",
    published: "Jan 28, 02:40 PM",
    author: "A. Rao",
    notes: "Initial refactor plan import",
  },
  {
    id: "v-6",
    version: "v0.9.0",
    workflow: "Automated Defect Resolution",
    published: "Jan 22, 10:05 AM",
    author: "A. Chatterjee",
    notes: "Triage prompt evaluation harness",
  },
];

export const workflowSettings = {
  defaultProject: "customer-portal",
  concurrency: "3",
  budget: "250",
  retention: "90",
  notifyFailure: true,
  notifyApproval: true,
  autoRetry: false,
  requireReview: true,
};

export const projectOptions = [
  { value: "customer-portal", label: "Customer Portal Revamp" },
  { value: "loan-origination", label: "Loan Origination Platform" },
  { value: "claims-automation", label: "Claims Automation" },
  { value: "partner-onboarding", label: "Partner Onboarding" },
  { value: "mobile-modernization", label: "Mobile Modernization" },
  { value: "data-platform", label: "Data Platform" },
];
