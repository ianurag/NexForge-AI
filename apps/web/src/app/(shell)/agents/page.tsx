import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import Link from "next/link";

const agents = [
  {
    name: "Business Analysis",
    icon: "file-text",
    model: "Claude Sonnet 4.5",
    subs: ["Parser", "Requirement analyst", "Gap analyst", "Story writer"],
    status: "active" as const,
    runs: 148,
  },
  {
    name: "Architecture",
    icon: "network",
    model: "Claude Opus 4.5",
    subs: ["System", "API", "Database", "Infrastructure"],
    status: "active" as const,
    runs: 96,
  },
  {
    name: "Experience Design",
    icon: "layers",
    model: "Claude Sonnet 4.5",
    subs: ["UX", "Wireframe", "Accessibility"],
    status: "active" as const,
    runs: 74,
  },
  {
    name: "Planning",
    icon: "list-checks",
    model: "GPT-5.1",
    subs: ["Epic", "Task", "Dependency"],
    status: "active" as const,
    runs: 132,
  },
  {
    name: "Development",
    icon: "code",
    model: "GPT-5.1 Codex",
    subs: ["Frontend", "Backend", "Database", "Integration", "Reviewer"],
    status: "active" as const,
    runs: 412,
  },
  {
    name: "Quality",
    icon: "flask",
    model: "Claude Sonnet 4.5",
    subs: ["Test design", "API", "Browser", "Defect analyst"],
    status: "active" as const,
    runs: 268,
  },
  {
    name: "Security",
    icon: "shield",
    model: "Deterministic + LLM triage",
    subs: ["SAST", "Dependency", "Secret", "Container"],
    status: "active" as const,
    runs: 190,
  },
  {
    name: "DevOps",
    icon: "rocket",
    model: "Claude Sonnet 4.5",
    subs: ["Build", "Infrastructure", "Deploy", "Rollback"],
    status: "degraded" as const,
    runs: 87,
  },
];

export default function AgentsPage() {
  return (
    <>
      <PageHeader
        title="Agents"
        subtitle="Supervisor agents and their specialist workers, with the models, tools and budgets they are allowed to use."
        actions={
          <>
            <Link
              href="/agents/templates"
              className="inline-flex h-8 items-center justify-center gap-2 rounded-lg border border-line-strong bg-elevated px-3 text-[12.5px] font-medium text-ink transition-colors hover:border-subtle/50 hover:bg-overlay"
            >
              <Icon name="blocks" className="h-3.5 w-3.5" />
              Templates
            </Link>
            <Link
              href="/agents/register"
              className="inline-flex h-8 items-center justify-center gap-2 rounded-lg bg-brand px-3 text-[12.5px] font-medium text-white shadow-[0_1px_0_rgba(255,255,255,0.18)_inset,0_6px_16px_-8px_var(--nf-brand)] transition-colors hover:bg-brand-strong"
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Register Agent
            </Link>
          </>
        }
      />

      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ["Master orchestrator", "Policy gates · budgets · routing", "Online"],
          ["Registered supervisors", "8 supervisors · 27 workers", "All versioned"],
          ["Execution policy", "Pinned · v12 · 2h ago", "Signed"],
        ].map(([title, body, meta]) => (
          <div key={title} className="nf-card flex items-center gap-3 p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
              <Icon name="bot" className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-ink">{title}</p>
              <p className="truncate text-[10.5px] text-subtle">{body}</p>
            </div>
            <Badge tone="success" className="ml-auto shrink-0">
              {meta}
            </Badge>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {agents.map((a) => (
          <article
            key={a.name}
            className="nf-card flex flex-col p-4 transition-colors hover:border-line-strong"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
                <Icon name={a.icon} className="h-4 w-4" />
              </span>
              <Badge tone={a.status === "active" ? "success" : "warn"} dot>
                {a.status === "active" ? "Active" : "Degraded"}
              </Badge>
            </div>

            <h2 className="mt-3 text-[13px] font-semibold text-ink">{a.name}</h2>
            <p className="mt-0.5 font-mono text-[10px] text-subtle">{a.model}</p>

            <div className="mt-3 flex flex-wrap gap-1">
              {a.subs.map((s) => (
                <span
                  key={s}
                  className="rounded border border-line bg-elevated/50 px-1.5 py-0.5 text-[9.5px] text-muted"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-auto flex items-center justify-between border-t border-line pt-2.5">
              <span className="font-mono text-[10px] text-subtle tnum">{a.runs} runs</span>
              <Link
                href="/agents/register"
                className="text-[11px] font-medium text-brand hover:text-brand-strong"
              >
                Configure →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
