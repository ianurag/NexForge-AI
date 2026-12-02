export type Trend = "up" | "down" | "flat";

export type Kpi = {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: Trend;
  /** Whether this movement is favourable (drives colour, not direction). */
  good: boolean;
  series: number[];
};

export type StageStatus = "done" | "running" | "queued" | "blocked";

export type PipelineStage = {
  id: string;
  label: string;
  icon: string;
  status: StageStatus;
  detail: string;
};

export type AgentEvent = {
  id: string;
  time: string;
  agent: string;
  icon: string;
  message: string;
  status: "done" | "running" | "queued";
  meta?: string;
};

export type ProjectStatus = "running" | "approval" | "at-risk" | "completed";

export type Project = {
  id: string;
  name: string;
  slug: string;
  meta: string;
  status: ProjectStatus;
  progress: number;
  owner: { initials: string; name: string };
  updated: string;
};

export type Approval = {
  id: string;
  title: string;
  project: string;
  priority: "High" | "Medium" | "Low";
  digest: string;
  age: string;
};

export type Environment = {
  id: string;
  name: string;
  status: "healthy" | "degraded" | "down";
  version: string;
  uptime: string;
};

export type CostPoint = { label: string; value: number };

export type SecurityFinding = {
  severity: "Critical" | "High" | "Medium" | "Low";
  count: number;
  tone: "danger" | "warn" | "info" | "success";
};

export type Metric = {
  id: string;
  label: string;
  value: number;
  caption: string;
  delta: string;
};
