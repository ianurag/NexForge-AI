import { notFound } from "next/navigation";
import { projects } from "@/lib/data";
import { SdlcSpine } from "@/components/dashboard/sdlc-spine";
import { AgentTimeline } from "@/components/dashboard/agent-timeline";
import { SurfacePlaceholder } from "@/components/ui/surface";
import { Icon } from "@/components/ui/icon";
import { projectStages } from "@/lib/project-stages";
import { RequirementsView } from "@/components/requirements/requirements-view";

const stageContent: Record<
  string,
  {
    title: string;
    icon: string;
    description: string;
    bullets: string[];
    badge?: { label: string; tone: "brand" | "warn" | "success" | "neutral" };
    note?: string;
  }
> = {
  requirements: {
    title: "Requirements workspace",
    icon: "file-text",
    description:
      "Extracted requirements, clarifications, conflicts and the traceability matrix for this project. The baseline freezes at G1.",
    badge: { label: "G1 required", tone: "warn" },
    bullets: [
      "Document viewer with page-level source anchors",
      "Requirement table with IDs, priority and acceptance criteria",
      "Clarification queue with 48h SLA and escalation",
      "Conflicts and gaps triage",
      "Requirement traceability matrix",
      "Baseline version compare and G1 approval packet",
    ],
    note: "Backed by /api/v1/projects/:id/requirements · FR-002, FR-003",
  },
  architecture: {
    title: "Architecture workspace",
    icon: "network",
    description:
      "Generated HLD, LLD, ER diagrams, OpenAPI contracts and architecture decision records — all bound to the approved requirement baseline.",
    badge: { label: "G2 required", tone: "warn" },
    bullets: [
      "High-level architecture diagram",
      "Component and low-level design explorer",
      "Database ERD with migration plan",
      "OpenAPI contract viewer with diff",
      "Architecture decision records",
      "G2 approval packet with spec digest",
    ],
    note: "Backed by /api/v1/projects/:id/architecture · FR-004",
  },
  design: {
    title: "Experience design",
    icon: "layers",
    description:
      "Screen inventory, user journeys, wireframes and accessibility criteria mapped to approved user stories.",
    badge: { label: "G2 required", tone: "warn" },
    bullets: [
      "Screen inventory mapped to user stories",
      "Journey maps per persona",
      "Wireframe viewer with annotations",
      "Responsive layout previews",
      "Accessibility criteria (WCAG 2.2 AA)",
      "UX sign-off tab inside the G2 packet",
    ],
    note: "Backed by /api/v1/projects/:id/design · FR-005",
  },
  agents: {
    title: "Agent configuration",
    icon: "bot",
    description:
      "Which agents run for this project, on which models, with which tools and budgets — versioned as an execution policy.",
    bullets: [
      "Supervisor and sub-agent assignment",
      "Model selection per role",
      "Tool permissions and sandbox scope",
      "Execution budget and retry ceiling",
      "Prompt version pinning",
      "Execution history for this project",
    ],
    note: "Backed by /api/v1/projects/:id/agent-policy · FR-017",
  },
  flow: {
    title: "Orchestration flow",
    icon: "workflow",
    description:
      "A read-only view of the live task graph: agent hierarchy, parallel branches, human gates and remediation loops.",
    badge: { label: "Read-only in MVP", tone: "brand" },
    bullets: [
      "Live DAG with node-level status",
      "Master orchestrator and supervisor hierarchy",
      "Parallel and conditional branches",
      "Human approval and quality gate nodes",
      "Bounded remediation loops",
      "Execution replay on the canvas",
    ],
    note: "Visual editing is deferred to v1.1 per BRD §03 · FR-006",
  },
  build: {
    title: "Build workspace",
    icon: "code",
    description:
      "Task graph, agent execution timeline, generated source, pull requests and the merge queue.",
    bullets: [
      "Task board with dependency graph",
      "Agent execution timeline (Gantt)",
      "Source explorer with diffs",
      "Pull request review queue",
      "Merge queue and branch protection",
      "Live execution logs",
    ],
    note: "Backed by /api/v1/projects/:id/builds · FR-007, FR-008",
  },
  guard: {
    title: "Guard — quality & security",
    icon: "shield",
    description:
      "Independent test evidence, coverage mapped to requirements, security findings and the release readiness assessment.",
    bullets: [
      "Unit, integration and browser suite results",
      "Coverage mapped to mandatory requirements",
      "SAST, dependency, secret and container scans",
      "SBOM and exception authorisation",
      "Defect management and remediation history",
      "Release readiness assessment",
    ],
    note: "Backed by /api/v1/projects/:id/quality · FR-009 to FR-011",
  },
  deploy: {
    title: "Deploy — environments & releases",
    icon: "rocket",
    description:
      "Provisioned environments, CI/CD pipeline, immutable artifacts, G3 UAT sign-off, G4 release authorisation and rollback.",
    bullets: [
      "Environment inventory and health",
      "Infrastructure provisioning plan",
      "Pipeline visualisation with artifact digests",
      "G3 UAT and quality sign-off packet",
      "G4 release authorisation",
      "Rollback and recovery console",
    ],
    note: "Backed by /api/v1/projects/:id/deployments · FR-013 to FR-015",
  },
  pulse: {
    title: "Pulse — operations",
    icon: "activity",
    description:
      "Application health, agent performance, token consumption, cost and incidents for this project.",
    bullets: [
      "Health, latency and error budget",
      "Agent performance and success rates",
      "Token and cost breakdown by stage",
      "Incident timeline",
      "Logs, metrics and traces",
      "Maintenance PR proposals",
    ],
    note: "Backed by /api/v1/projects/:id/telemetry · FR-016",
  },
  settings: {
    title: "Project settings",
    icon: "settings",
    description:
      "Stack, deployment target, approval policy, budget, members and integrations for this project.",
    bullets: [
      "Stack and template selection",
      "Repository and cloud target",
      "Approval policy and gate assignees",
      "Budget ceiling and alert thresholds",
      "Member roles and access",
      "Danger zone: archive or delete project",
    ],
    note: "Backed by /api/v1/projects/:id/settings · FR-001",
  },
};

const statTiles = [
  { label: "Progress", value: "64%", hint: "Build in progress" },
  { label: "Requirements", value: "28", hint: "26 approved · 2 open" },
  { label: "Tests", value: "1,450", hint: "of 1,498 passing" },
  { label: "Open findings", value: "18", hint: "0 critical" },
];

export default async function ProjectStagePage({
  params,
}: {
  params: Promise<{ id: string; stage: string }>;
}) {
  const { id, stage } = await params;
  const project = projects.find((p) => p.slug === id);
  if (!project) notFound();

  const known = projectStages.some((s) => s.slug === stage);
  if (!known) notFound();

  if (stage === "requirements") {
    return <RequirementsView projectName={project.name} />;
  }

  if (stage === "overview") {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {statTiles.map((tile) => (
            <div key={tile.label} className="nf-card p-4">
              <p className="text-[11.5px] font-medium text-muted">{tile.label}</p>
              <p className="mt-1.5 text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
                {tile.value}
              </p>
              <p className="mt-2 text-[10.5px] text-subtle">{tile.hint}</p>
            </div>
          ))}
        </div>

        <div className="nf-card flex flex-wrap items-center justify-between gap-3 border-brand/25 bg-brand-soft px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand/30 bg-surface text-brand">
              <Icon name="zap" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[12.5px] font-medium text-ink">
                Next action · QA agent is executing 186 test cases
              </p>
              <p className="text-[11.5px] text-muted">
                126 of 186 complete · estimated 8m remaining · $41 spent in this stage
              </p>
            </div>
          </div>
          <button className="rounded-lg border border-brand/30 bg-surface px-3 py-1.5 text-[11.5px] font-medium text-brand-strong">
            Open run →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <SdlcSpine />
          </div>
          <div className="xl:col-span-4">
            <AgentTimeline />
          </div>
        </div>
      </div>
    );
  }

  const content = stageContent[stage];
  if (!content) notFound();

  return (
    <SurfacePlaceholder
      icon={content.icon}
      title={content.title}
      description={content.description}
      bullets={content.bullets}
      badge={content.badge}
      note={content.note}
    />
  );
}
