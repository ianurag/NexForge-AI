"use client";

import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/workflows/dialog";
import {
  ToastViewport,
  type ToastMessage,
  type ToastTone,
} from "@/components/workflows/toast";
import { DeploymentKpiStrip } from "./kpi-strip";
import { EnvironmentHealth, ReleaseControlPlane } from "./overview-panels";
import {
  DeploymentActivity,
  QuickActions,
  RecentDeployments,
} from "./overview-lists";
import {
  ApprovalsPanel,
  ArtifactsPanel,
  ConfigurationPanel,
  DeploymentsTable,
  PipelinePanel,
} from "./panels";
import {
  deployTabs,
  environments,
  initialDeployments,
  type DeployTab,
  type DeploymentRow,
} from "./data";

export function DeploymentsView() {
  const [tab, setTab] = useState<DeployTab>("overview");
  const [rows, setRows] = useState<DeploymentRow[]>(initialDeployments);

  const [releaseOpen, setReleaseOpen] = useState(false);
  const [releaseVersion, setReleaseVersion] = useState("v2.2.2");
  const [releaseNotes, setReleaseNotes] = useState("");

  const [deployOpen, setDeployOpen] = useState(false);
  const [deployEnv, setDeployEnv] = useState("production");
  const [deployRelease, setDeployRelease] = useState("RLS-054");
  const [deployStrategy, setDeployStrategy] = useState("rolling");

  const [detail, setDetail] = useState<DeploymentRow | null>(null);
  const [actionRow, setActionRow] = useState<DeploymentRow | null>(null);
  const [rollbackRow, setRollbackRow] = useState<DeploymentRow | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastId = useRef(0);
  const seq = useRef(55);

  const dismissToast = useCallback(() => setToast(null), []);
  const notify = useCallback(
    (message: string, detailText?: string, tone: ToastTone = "success") => {
      toastId.current += 1;
      setToast({ id: toastId.current, message, detail: detailText, tone });
    },
    [],
  );

  const recent = rows.slice(0, 5);

  const tabCounts: Partial<Record<DeployTab, number>> = {
    deployments: rows.length,
    artifacts: 6,
    approvals: 4,
  };

  function createRelease() {
    if (releaseVersion.trim().length < 3) return;
    seq.current += 1;
    const id = `RLS-${String(seq.current).padStart(3, "0")}`;
    const created: DeploymentRow = {
      id,
      version: releaseVersion.trim().startsWith("v")
        ? releaseVersion.trim()
        : `v${releaseVersion.trim()}`,
      environment: "Staging",
      status: "queued",
      deployedAt: "Just now",
      actor: "A. Rao",
      commit: Math.random().toString(16).slice(2, 9),
      digest: `sha256:${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`,
    };
    setRows((current) => [created, ...current]);
    setReleaseOpen(false);
    setReleaseNotes("");
    notify("Release created", `${id} · ${created.version} · awaiting promotion`);
    setTab("deployments");
  }

  function deployToEnvironment() {
    const env =
      environments.find((item) => item.id === deployEnv)?.name ?? "Production";
    const release =
      rows.find((row) => row.id === deployRelease) ?? rows[0];

    setRows((current) =>
      current.map((row) =>
        row.id === release.id
          ? {
              ...row,
              environment: env as DeploymentRow["environment"],
              status: "in-progress" as const,
              deployedAt: "Just now",
            }
          : row,
      ),
    );
    setDeployOpen(false);
    notify(
      "Deployment started",
      `${release.id} → ${env} · ${deployStrategy} strategy`,
    );
    setTab("overview");
  }

  function rollback() {
    if (!rollbackRow) return;
    const target = rollbackRow;
    setRows((current) =>
      current.map((row) =>
        row.id === target.id
          ? {
              ...row,
              status: "failed" as const,
              deployedAt: "Rolled back just now",
            }
          : row,
      ),
    );
    setRollbackRow(null);
    notify("Rollback complete", `${target.id} · ${target.environment} restored`, "info");
  }

  function rerun(row: DeploymentRow) {
    setRows((current) =>
      current.map((item) =>
        item.id === row.id ? { ...item, status: "in-progress" as const } : item,
      ),
    );
    setActionRow(null);
    notify("Deployment restarted", `${row.id} → ${row.environment}`);
  }

  const selectedEnv = environments.find((item) => item.id === deployEnv);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand-soft text-brand">
            <Icon name="boxes" className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
              Deployments
            </h1>
            <p className="mt-1 max-w-[660px] text-[12.5px] leading-relaxed text-muted">
              Environments, immutable artifacts, CI/CD pipelines and
              approval-based production releases.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="lg" onClick={() => setReleaseOpen(true)}>
            <Icon name="plus" className="h-3.5 w-3.5" />
            Create Release
          </Button>
          <div className="flex items-center">
            <Button
              size="lg"
              onClick={() => {
                setDeployRelease(rows[0]?.id ?? "RLS-054");
                setDeployOpen(true);
              }}
            >
              <Icon name="play" className="h-3.5 w-3.5" />
              Deploy
            </Button>
            <button
              type="button"
              onClick={() => {
                setDeployRelease(rows[0]?.id ?? "RLS-054");
                setDeployOpen(true);
              }}
              aria-label="Choose an environment to deploy to"
              className="ml-1 inline-flex h-9 w-8 items-center justify-center rounded-[10px] border border-line-strong bg-elevated text-muted transition-colors hover:bg-overlay hover:text-ink"
            >
              <Icon name="chevron-down" className="h-3.5 w-3.5" />
            </button>
          </div>
          <Button
            size="lg"
            aria-label="More deployment actions"
            onClick={() => setTab("configuration")}
          >
            <Icon name="ellipsis" className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Deployment views"
        className="no-scrollbar -mx-1 flex items-center gap-0.5 overflow-x-auto border-b border-line px-1"
      >
        {deployTabs.map((item) => {
          const active = tab === item.id;
          const count = tabCounts[item.id];
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                "-mb-px flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-[12.5px] font-medium transition-colors",
                active
                  ? "border-brand bg-gradient-to-b from-brand/10 to-transparent text-ink"
                  : "border-transparent text-muted hover:bg-elevated/40 hover:text-ink",
              )}
            >
              <Icon
                name={item.icon}
                className={cn("h-[15px] w-[15px]", active ? "text-brand" : "text-subtle")}
                strokeWidth={1.7}
              />
              {item.label}
              {typeof count === "number" ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[9.5px] leading-[15px] tnum",
                    active ? "bg-brand/15 text-brand" : "bg-elevated text-subtle",
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-3 space-y-3">
        {tab === "overview" ? (
          <div className="space-y-3">
            <div className="grid gap-3 xl:grid-cols-[minmax(0,0.82fr)_minmax(0,2fr)]">
              <EnvironmentHealth onViewAll={() => setTab("deployments")} />
              <div className="min-w-0 space-y-3">
                <DeploymentKpiStrip deployments={rows} onDrill={() => setTab("deployments")} />
                <ReleaseControlPlane onViewPipeline={() => setTab("pipeline")} />
              </div>
            </div>

            <div className="grid gap-3 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.15fr)_minmax(0,0.75fr)]">
              <RecentDeployments
                rows={recent}
                onViewAll={() => setTab("deployments")}
                onAction={setActionRow}
              />
              <DeploymentActivity />
              <QuickActions
                onCreate={() => setReleaseOpen(true)}
                onDeploy={() => {
                  setDeployRelease(rows[0]?.id ?? "RLS-054");
                  setDeployOpen(true);
                }}
                onManage={() => setTab("deployments")}
                onApprovals={() => setTab("approvals")}
                onSettings={() => setTab("configuration")}
              />
            </div>
          </div>
        ) : null}

        {tab === "pipeline" ? (
          <PipelinePanel onDeploy={() => setDeployOpen(true)} />
        ) : null}

        {tab === "deployments" ? (
          <DeploymentsTable rows={rows} onAction={setActionRow} />
        ) : null}

        {tab === "artifacts" ? <ArtifactsPanel /> : null}
        {tab === "approvals" ? <ApprovalsPanel /> : null}
        {tab === "configuration" ? <ConfigurationPanel /> : null}
      </div>

      <Dialog
        open={releaseOpen}
        onClose={() => setReleaseOpen(false)}
        title="Create release"
        subtitle="A release pins an immutable artifact to a version for promotion."
        width={500}
        footer={
          <>
            <Button size="md" onClick={() => setReleaseOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={createRelease}
              disabled={releaseVersion.trim().length < 3}
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Create release
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Version
            </span>
            <input
              value={releaseVersion}
              onChange={(event) => setReleaseVersion(event.target.value)}
              placeholder="v2.2.2"
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-3 font-mono text-[12px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Release notes (optional)
            </span>
            <textarea
              value={releaseNotes}
              onChange={(event) => setReleaseNotes(event.target.value)}
              rows={3}
              placeholder="What changed in this release…"
              className="w-full resize-none rounded-lg border border-line bg-elevated/60 px-3 py-2 text-[11.5px] leading-relaxed text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
            />
          </label>

          <div className="rounded-lg border border-line bg-elevated/30 px-3 py-2.5">
            <p className="text-[10px] font-medium text-ink">Source</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {["main", "9f3c2d1", "3 artifacts", "SBOM attached"].map((chip) => (
                <span
                  key={chip}
                  className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[9px] text-subtle"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-brand/25 bg-brand-soft px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-brand">
              <Icon name="info" className="h-3.5 w-3.5" />
              Promotion policy
            </p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
              The release starts in Staging. Production requires G3 and G4
              approvals against this artifact digest.
            </p>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={deployOpen}
        onClose={() => setDeployOpen(false)}
        title="Deploy to environment"
        subtitle="Promote a pinned artifact with a controlled rollout strategy."
        width={500}
        footer={
          <>
            <Button size="md" onClick={() => setDeployOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={deployToEnvironment}>
              <Icon name="rocket" className="h-3.5 w-3.5" />
              Start deployment
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Release
            </span>
            <select
              value={deployRelease}
              onChange={(event) => setDeployRelease(event.target.value)}
              aria-label="Release to deploy"
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
            >
              {rows.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.id} · {row.version} · {row.environment}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Target environment
            </span>
            <select
              value={deployEnv}
              onChange={(event) => setDeployEnv(event.target.value)}
              aria-label="Target environment"
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-2.5 text-[12px] text-ink outline-none focus:border-brand/60"
            >
              {environments.map((env) => (
                <option key={env.id} value={env.id}>
                  {env.name} · {env.version} · {env.instances} instances
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Strategy
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "rolling", label: "Rolling", icon: "refresh" },
                { id: "blue-green", label: "Blue/Green", icon: "layers" },
                { id: "canary", label: "Canary 10%", icon: "activity" },
              ].map((strategy) => {
                const active = deployStrategy === strategy.id;
                return (
                  <button
                    key={strategy.id}
                    type="button"
                    onClick={() => setDeployStrategy(strategy.id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex h-8 items-center justify-center gap-1 rounded-md border text-[10.5px] font-medium transition-colors",
                      active
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-elevated/50 text-muted hover:border-line-strong hover:text-ink",
                    )}
                  >
                    <Icon name={strategy.icon} className="h-3 w-3" />
                    {strategy.label}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedEnv ? (
            <div className="flex items-center gap-2 rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
              <Icon name="globe" className="h-3.5 w-3.5 shrink-0 text-subtle" />
              <span className="min-w-0 flex-1 truncate font-mono text-[9.5px] text-subtle">
                {selectedEnv.url}
              </span>
              <span className="shrink-0 text-[9px] text-subtle">
                {selectedEnv.instances} instances
              </span>
            </div>
          ) : null}

          {deployEnv === "production" ? (
            <div className="rounded-lg border border-warn/25 bg-warn-soft px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-warn">
                <Icon name="alert-triangle" className="h-3.5 w-3.5" />
                Production requires approval
              </p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                The deployment pauses at G4 until a second approver signs the
                artifact digest.
              </p>
            </div>
          ) : null}
        </div>
      </Dialog>

      <Dialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? detail.id : "Deployment"}
        subtitle={detail ? `${detail.version} · ${detail.environment}` : undefined}
        width={560}
        footer={
          <>
            <Button size="md" onClick={() => setDetail(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                if (!detail) return;
                const target = detail;
                setDetail(null);
                notify("Deployment log opened", `${target.id} · ${target.environment}`);
              }}
            >
              <Icon name="terminal" className="h-3.5 w-3.5" />
              View logs
            </Button>
          </>
        }
      >
        {detail ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Status", detail.status === "success" ? "Success" : detail.status === "failed" ? "Failed" : "In progress"],
                ["Environment", detail.environment],
                ["Deployed", detail.deployedAt],
                ["Actor", detail.actor],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border border-line bg-elevated/40 px-2.5 py-2"
                >
                  <p className="text-[9px] uppercase tracking-wide text-subtle">{label}</p>
                  <p className="mt-0.5 truncate text-[10.5px] font-medium text-ink">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-line bg-base px-3 py-2 font-mono text-[10px] leading-relaxed text-muted">
              <p>commit {detail.commit}</p>
              <p>artifact {detail.digest}</p>
              <p>strategy rolling · 3 health checks passed</p>
            </div>

            <div>
              <p className="nf-eyebrow">Deployment steps</p>
              <ul className="mt-1 divide-y divide-line rounded-lg border border-line">
                {[
                  ["Pull artifact", "done"],
                  ["Drain connections", "done"],
                  ["Start new instances", "done"],
                  ["Health checks", detail.status === "failed" ? "failed" : "done"],
                  ["Route traffic", detail.status === "success" ? "done" : "pending"],
                ].map(([label, state]) => (
                  <li
                    key={label}
                    className="flex items-center gap-2 px-2.5 py-1.5 text-[10.5px] text-muted"
                  >
                    <Icon
                      name={
                        state === "done"
                          ? "check-circle"
                          : state === "failed"
                            ? "x"
                            : "clock"
                      }
                      className={cn(
                        "h-3 w-3",
                        state === "done"
                          ? "text-success"
                          : state === "failed"
                            ? "text-danger"
                            : "text-subtle",
                      )}
                    />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(actionRow)}
        onClose={() => setActionRow(null)}
        title={actionRow ? actionRow.id : "Deployment"}
        subtitle={actionRow ? `${actionRow.version} · ${actionRow.environment}` : undefined}
        width={420}
        footer={
          <Button size="md" onClick={() => setActionRow(null)}>
            Close
          </Button>
        }
      >
        {actionRow ? (
          <div className="space-y-1">
            {[
              {
                label: "View details",
                icon: "eye",
                onClick: () => {
                  setDetail(actionRow);
                  setActionRow(null);
                },
              },
              {
                label: "View deployment log",
                icon: "terminal",
                onClick: () => {
                  notify("Deployment log opened", actionRow.id);
                  setActionRow(null);
                },
              },
              {
                label: "Re-run deployment",
                icon: "refresh",
                onClick: () => rerun(actionRow),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-muted transition-colors hover:bg-elevated hover:text-ink"
              >
                <Icon name={item.icon} className="h-3.5 w-3.5 text-subtle" />
                {item.label}
              </button>
            ))}
            <div className="my-1 h-px bg-line" />
            <button
              type="button"
              onClick={() => {
                setRollbackRow(actionRow);
                setActionRow(null);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-danger transition-colors hover:bg-danger-soft"
            >
              <Icon name="arrow-left" className="h-3.5 w-3.5" />
              Roll back this deployment
            </button>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(rollbackRow)}
        onClose={() => setRollbackRow(null)}
        title="Roll back deployment?"
        subtitle="Traffic returns to the previous healthy release in this environment."
        width={460}
        footer={
          <>
            <Button size="md" onClick={() => setRollbackRow(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="md" onClick={rollback}>
              <Icon name="arrow-left" className="h-3.5 w-3.5" />
              Roll back
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-relaxed text-muted">
          Rolling back{" "}
          <span className="font-medium text-ink">{rollbackRow?.id}</span> will
          restore the previous artifact in{" "}
          <span className="font-medium text-ink">{rollbackRow?.environment}</span>.
          The current digest is retained for audit.
        </p>
      </Dialog>

      <ToastViewport toast={toast} onDismiss={dismissToast} />
    </>
  );
}
