"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  approvals,
  artifacts,
  environments,
  releasePipeline,
  rollbackHistory,
  settingsGroups,
  type DeploymentRow,
} from "./data";

const statusMeta = {
  success: { tone: "success" as const, label: "Success" },
  failed: { tone: "danger" as const, label: "Failed" },
  "in-progress": { tone: "brand" as const, label: "In Progress" },
  queued: { tone: "warn" as const, label: "Queued" },
};

const envTone: Record<DeploymentRow["environment"], string> = {
  Production: "border-brand/25 bg-brand-soft text-brand",
  Staging: "border-accent/25 bg-accent/10 text-accent",
  Development: "border-line bg-elevated text-muted",
};

function Panel({
  icon,
  title,
  subtitle,
  action,
  children,
  className,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("nf-card min-w-0", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name={icon} className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[13px] font-semibold text-ink">{title}</h2>
            {subtitle ? (
              <p className="truncate text-[10.5px] text-subtle">{subtitle}</p>
            ) : null}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PipelinePanel({ onDeploy }: { onDeploy: () => void }) {
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <Panel
        icon="git-branch"
        title="Release pipeline · RLS-054"
        subtitle="main · v2.2.1 → Production"
        action={
          <Badge tone="brand" dot>
            Deploying
          </Badge>
        }
      >
        <ol className="space-y-0 border-t border-line px-4 py-3">
          {releasePipeline.map((stage, index) => {
            const last = index === releasePipeline.length - 1;
            const complete = stage.state === "complete";
            const active = stage.state === "active";

            return (
              <li key={stage.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                      complete
                        ? "border-success/50 bg-success-soft text-success"
                        : active
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line-strong bg-elevated text-subtle",
                    )}
                  >
                    <Icon
                      name={complete ? "check" : active ? "loader" : stage.icon}
                      className={cn("h-4 w-4", active && "animate-spin")}
                      strokeWidth={complete ? 2.4 : 1.8}
                    />
                  </span>
                  {!last ? (
                    <span
                      aria-hidden
                      className={cn(
                        "my-0.5 w-px flex-1",
                        complete ? "bg-success/40" : "bg-line",
                      )}
                      style={{ minHeight: 18 }}
                    />
                  ) : null}
                </div>

                <div className={cn("min-w-0 flex-1", !last && "pb-2.5")}>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[11.5px] font-semibold text-ink">{stage.label}</p>
                    <span className="font-mono text-[9.5px] text-subtle tnum">
                      {stage.time}
                    </span>
                    {active ? (
                      <Badge tone="brand" className="px-1.5 py-[1px] text-[8.5px]">
                        Running
                      </Badge>
                    ) : null}
                  </div>
                  <p className="truncate text-[9.5px] text-subtle">{stage.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2">
          <span className="font-mono text-[9.5px] text-subtle">
            Artifact sha256:9f3c…2d14
          </span>
          <button
            type="button"
            onClick={onDeploy}
            className="ml-auto inline-flex h-7 items-center gap-1 rounded-md border border-brand/30 bg-brand-soft px-2 text-[10.5px] font-medium text-brand transition-colors hover:bg-brand/15"
          >
            <Icon name="rocket" className="h-3 w-3" />
            Deploy next stage
          </button>
        </div>
      </Panel>

      <Panel icon="layers" title="Environments" subtitle="Live inventory">
        <ul className="divide-y divide-line border-t border-line">
          {environments.map((env) => (
            <li key={env.id} className="px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-ink">
                  {env.name}
                </span>
                <Badge tone="success" dot className="px-1.5 py-[1px] text-[8.5px]">
                  Healthy
                </Badge>
                <span className="font-mono text-[9px] text-subtle">{env.version}</span>
              </div>
              <p className="mt-0.5 truncate font-mono text-[9px] text-subtle">
                {env.url}
              </p>
              <div className="mt-1 flex items-center gap-3 text-[9px] text-subtle">
                <span>{env.instances} instances</span>
                <span>{env.region}</span>
                <span className="ml-auto tnum">CPU {env.cpu}%</span>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel icon="activity" title="Rollback history" subtitle="Recovery events" className="xl:col-span-2">
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[460px] table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-elevated/20 text-[9.5px] font-medium text-subtle">
                <th className="w-[86px] py-1.5 pl-4 pr-1.5 font-medium">Release</th>
                <th className="w-[100px] px-1.5 py-1.5 font-medium">Environment</th>
                <th className="px-1.5 py-1.5 font-medium">Reason</th>
                <th className="w-[104px] px-1.5 py-1.5 font-medium">When</th>
                <th className="w-[74px] py-1.5 pl-1.5 pr-4 text-right font-medium">
                  Recovery
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rollbackHistory.map((row) => (
                <tr key={row.release}>
                  <td className="py-2 pl-4 pr-1.5 font-mono text-[9.5px] font-medium text-ink">
                    {row.release}
                  </td>
                  <td className="px-1.5 py-2">
                    <span
                      className={cn(
                        "inline-flex rounded-md border px-1.5 py-[2px] text-[9px] font-medium",
                        envTone[row.environment as DeploymentRow["environment"]],
                      )}
                    >
                      {row.environment}
                    </span>
                  </td>
                  <td className="truncate px-1.5 py-2 text-[10px] text-muted">
                    {row.reason}
                  </td>
                  <td className="truncate px-1.5 py-2 text-[9.5px] text-subtle">
                    {row.time}
                  </td>
                  <td className="py-2 pl-1.5 pr-4 text-right font-mono text-[9.5px] text-muted tnum">
                    {row.duration}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

export function DeploymentsTable({
  rows,
  onAction,
}: {
  rows: DeploymentRow[];
  onAction: (row: DeploymentRow) => void;
}) {
  return (
    <Panel
      icon="rocket"
      title="All deployments"
      subtitle={`${rows.length} releases in the current window`}
    >
      <div className="overflow-x-auto border-t border-line">
        <table className="w-full min-w-[640px] table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-elevated/20 text-[9.5px] font-medium text-subtle">
              <th className="w-[78px] py-1.5 pl-4 pr-1.5 font-medium">Release</th>
              <th className="w-[68px] px-1.5 py-1.5 font-medium">Version</th>
              <th className="w-[100px] px-1.5 py-1.5 font-medium">Environment</th>
              <th className="w-[98px] px-1.5 py-1.5 font-medium">Status</th>
              <th className="px-1.5 py-1.5 font-medium">Deployed At</th>
              <th className="w-[78px] px-1.5 py-1.5 font-medium">Actor</th>
              <th className="w-[84px] px-1.5 py-1.5 font-medium">Commit</th>
              <th className="w-9 py-1.5 pl-1.5 pr-4 text-right font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => {
              const meta = statusMeta[row.status];
              return (
                <tr key={row.id} className="transition-colors hover:bg-elevated/25">
                  <td className="whitespace-nowrap py-2 pl-4 pr-1.5 font-mono text-[9.5px] font-medium text-ink">
                    {row.id}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2 font-mono text-[9.5px] text-muted">
                    {row.version}
                  </td>
                  <td className="px-1.5 py-2">
                    <span
                      className={cn(
                        "inline-flex rounded-md border px-1.5 py-[2px] text-[9px] font-medium",
                        envTone[row.environment],
                      )}
                    >
                      {row.environment}
                    </span>
                  </td>
                  <td className="px-1.5 py-2">
                    <Badge tone={meta.tone} dot className="px-1.5 py-[2px] text-[9px]">
                      {meta.label}
                    </Badge>
                  </td>
                  <td className="truncate px-1.5 py-2 text-[9.5px] text-muted">
                    {row.deployedAt}
                  </td>
                  <td className="truncate px-1.5 py-2 text-[9.5px] text-muted">
                    {row.actor}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2 font-mono text-[9px] text-subtle">
                    {row.commit}
                  </td>
                  <td className="py-2 pl-1.5 pr-4 text-right">
                    <button
                      type="button"
                      onClick={() => onAction(row)}
                      aria-label={`Actions for ${row.id}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-subtle transition-colors hover:bg-overlay hover:text-ink"
                    >
                      <Icon name="ellipsis" className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export function ArtifactsPanel() {
  return (
    <Panel
      icon="boxes"
      title="Immutable artifacts"
      subtitle="Digest-pinned outputs promoted between environments"
      action={
        <Badge tone="success" dot>
          All signed
        </Badge>
      }
    >
      <div className="grid gap-2 border-t border-line p-3 sm:grid-cols-2 xl:grid-cols-3">
        {artifacts.map((artifact) => (
          <div
            key={artifact.id}
            className="rounded-lg border border-line bg-elevated/20 p-2.5 transition-colors hover:border-line-strong hover:bg-elevated/40"
          >
            <div className="flex items-start gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-subtle">
                <Icon
                  name={
                    artifact.kind === "container"
                      ? "boxes"
                      : artifact.kind === "sbom"
                        ? "shield"
                        : artifact.kind === "doc"
                          ? "file-text"
                          : "layers"
                  }
                  className="h-3.5 w-3.5"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-[10.5px] font-medium text-ink"
                  title={artifact.name}
                >
                  {artifact.name}
                </p>
                <p className="truncate font-mono text-[9px] text-subtle">
                  {artifact.digest}
                </p>
              </div>
              {artifact.signed ? (
                <Icon
                  name="shield-check"
                  className="h-3 w-3 shrink-0 text-success"
                />
              ) : null}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-1.5">
              <span className="font-mono text-[9px] text-muted">
                {artifact.release} · {artifact.size}
              </span>
              <button
                type="button"
                aria-label={`Download ${artifact.name}`}
                className="text-subtle transition-colors hover:text-ink"
              >
                <Icon name="download" className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function ApprovalsPanel() {
  return (
    <Panel
      icon="shield-check"
      title="Release approvals"
      subtitle="Gate decisions bound to an artifact digest"
      action={
        <Badge tone="success" dot>
          3 approved
        </Badge>
      }
    >
      <div className="divide-y divide-line border-t border-line">
        {approvals.map((approval) => (
          <div key={approval.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
            <span className="w-[66px] shrink-0 font-mono text-[9.5px] font-medium text-ink">
              {approval.release}
            </span>
            <span className="min-w-[150px] flex-1 truncate text-[10.5px] text-muted">
              {approval.gate}
            </span>
            <span
              className={cn(
                "shrink-0 rounded-md border px-1.5 py-[2px] text-[9px] font-medium",
                envTone[approval.environment as DeploymentRow["environment"]],
              )}
            >
              {approval.environment}
            </span>
            <span className="hidden shrink-0 font-mono text-[9px] text-subtle sm:inline">
              {approval.digest}
            </span>
            <span className="hidden w-[92px] shrink-0 truncate text-[9px] text-subtle md:block">
              {approval.requested}
            </span>
            <Badge
              tone={approval.status === "approved" ? "success" : "danger"}
              dot
              className="shrink-0 px-1.5 py-[2px] text-[9px]"
            >
              {approval.status === "approved" ? "Approved" : "Rejected"}
            </Badge>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function ConfigurationPanel() {
  return (
    <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
      {settingsGroups.map((group) => (
        <Panel key={group.title} icon={group.icon} title={group.title}>
          <div className="space-y-1.5 border-t border-line px-3 py-2.5">
            {group.rows.map(([label, detail]) => (
              <div
                key={label}
                className="rounded-lg border border-line bg-elevated/30 px-2.5 py-2"
              >
                <p className="text-[10.5px] font-medium text-ink">{label}</p>
                <p className="text-[9.5px] leading-snug text-subtle">{detail}</p>
              </div>
            ))}
          </div>
        </Panel>
      ))}

      <Panel icon="gauge" title="Release SLOs" subtitle="30-day window" className="lg:col-span-2 xl:col-span-3">
        <div className="grid gap-3 border-t border-line px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Deployment frequency", 86, "28 deploys / 30d"],
            ["Change failure rate", 71, "7.1% (target < 5%)"],
            ["Lead time to deploy", 92, "8m 24s median"],
            ["MTTR", 88, "8m 12s median"],
          ].map(([label, value, detail]) => (
            <div key={String(label)}>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[10.5px] text-muted">{label}</span>
                <span className="shrink-0 font-mono text-[9px] text-subtle tnum">
                  {value}%
                </span>
              </div>
              <Progress
                value={Number(value)}
                tone={Number(value) >= 85 ? "success" : Number(value) >= 75 ? "brand" : "warn"}
                height={5}
                className="mt-1"
                label={String(label)}
              />
              <p className="mt-1 truncate text-[9px] text-subtle">{detail}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
