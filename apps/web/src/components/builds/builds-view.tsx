"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/workflows/dialog";
import {
  ToastViewport,
  type ToastMessage,
  type ToastTone,
} from "@/components/workflows/toast";
import { BuildKpiStrip } from "./kpi-strip";
import { BuildTabs, type BuildTab } from "./tabs";
import { RunBuildPanel, type BuildRequest } from "./run-build-panel";
import { BuildQueueTable } from "./build-queue";
import { RecentBuilds } from "./recent-builds";
import { PipelineView } from "./pipeline-view";
import {
  ArtifactsPanel,
  BuildRunsPanel,
  ConfigurationPanel,
  PipelinesPanel,
  ActivityFeed,
} from "./panels";
import {
  buildKpis,
  initialQueue,
  pipelines,
  recentBuilds,
  statusMeta,
  type Build,
} from "./data";

const defaultRequest: BuildRequest = {
  pipelineId: pipelines[0].id,
  branch: pipelines[0].branches[0],
  type: "full",
  options: ["tests", "analysis", "artifacts"],
};

export function BuildsView({ environment }: { environment: string }) {
  const [tab, setTab] = useState<BuildTab>("overview");
  const [queue, setQueue] = useState<Build[]>(initialQueue);
  const [recent, setRecent] = useState<Build[]>(recentBuilds);
  const [selectedId, setSelectedId] = useState(initialQueue[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [request, setRequest] = useState<BuildRequest>(defaultRequest);
  const [submitting, setSubmitting] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [pipelineName, setPipelineName] = useState("");
  const [pipelineBranch, setPipelineBranch] = useState("main");
  const [detailsBuild, setDetailsBuild] = useState<Build | null>(null);
  const [logsBuild, setLogsBuild] = useState<Build | null>(null);
  const [actionBuild, setActionBuild] = useState<Build | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastId = useRef(0);
  const buildSeq = useRef(4828);
  const timers = useRef<number[]>([]);

  const dismissToast = useCallback(() => setToast(null), []);
  const notify = useCallback(
    (message: string, detail?: string, tone: ToastTone = "success") => {
      toastId.current += 1;
      setToast({ id: toastId.current, message, detail, tone });
    },
    [],
  );

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const selected =
    queue.find((build) => build.id === selectedId) ??
    recent.find((build) => build.id === selectedId) ??
    queue[0] ??
    recent[0];

  const filteredQueue = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return queue;
    return queue.filter(
      (build) =>
        build.id.toLowerCase().includes(query) ||
        build.pipeline.toLowerCase().includes(query) ||
        build.branch.toLowerCase().includes(query) ||
        build.trigger.name.toLowerCase().includes(query),
    );
  }, [queue, search]);

  const allBuilds = useMemo(() => [...queue, ...recent], [queue, recent]);

  const liveKpis = buildKpis.map((kpi) => {
    if (kpi.id === "total") {
      return { ...kpi, value: String(328 + Math.max(0, allBuilds.length - 13)) };
    }
    if (kpi.id === "progress") {
      const active = queue.filter(
        (build) =>
          build.status === "running" ||
          build.status === "queued" ||
          build.status === "pending",
      ).length;
      return { ...kpi, value: String(active) };
    }
    return kpi;
  });

  const runningCount = queue.filter((build) => build.status === "running").length;

  function updateRequest(patch: Partial<BuildRequest>) {
    setRequest((current) => ({ ...current, ...patch }));
  }

  function runBuild() {
    setTab("overview");
    setSubmitting(true);
    const pipeline =
      pipelines.find((item) => item.id === request.pipelineId) ?? pipelines[0];

    timers.current.push(
      window.setTimeout(() => {
        buildSeq.current += 1;
        const id = `BLD-${buildSeq.current}`;
        const created: Build = {
          id,
          pipeline: pipeline.name,
          branch: request.branch,
          trigger: { initials: "AR", name: "A. Rao" },
          status: "running",
          duration: "0m 04s",
          started: "Just now",
          artifacts: 0,
          commit: Math.random().toString(16).slice(2, 9),
          stages: pipeline.stages.map((stage, index) => ({
            id: `${stage}-${index}`,
            label: stage,
            icon:
              index === 0
                ? "git-branch"
                : index === 1
                  ? "hammer"
                  : stage.toLowerCase().includes("test")
                    ? "test"
                    : stage.toLowerCase().includes("security")
                      ? "shield"
                      : stage.toLowerCase().includes("package")
                        ? "boxes"
                        : "search",
            state: index === 0 ? "running" : "queued",
            duration: index === 0 ? "4s" : "—",
          })),
        };

        setQueue((current) => [created, ...current].slice(0, 8));
        setSelectedId(id);
        setSubmitting(false);
        notify(
          "Build queued",
          `${id} · ${pipeline.name} · ${request.branch} · ${environment}`,
        );

        timers.current.push(
          window.setTimeout(() => {
            setQueue((current) =>
              current.map((build) =>
                build.id === id
                  ? {
                      ...build,
                      status: "running",
                      duration: "1m 30s",
                      stages: build.stages.map((stage, index) => ({
                        ...stage,
                        state: index < 2 ? "done" : index === 2 ? "running" : "queued",
                        duration: index < 2 ? "22s" : index === 2 ? "12s" : "—",
                      })),
                    }
                  : build,
              ),
            );
          }, 4500),
        );
      }, 900),
    );
  }

  function rerun(build: Build) {
    const pipeline =
      pipelines.find((item) => item.name === build.pipeline) ?? pipelines[0];
    setRequest((current) => ({
      ...current,
      pipelineId: pipeline.id,
      branch: pipeline.branches.includes(build.branch)
        ? build.branch
        : pipeline.branches[0],
    }));
    setActionBuild(null);
    setTab("overview");
    notify("Build form prefilled", `${pipeline.name} · ${build.branch}`, "info");
  }

  function cancelBuild(build: Build) {
    setQueue((current) => current.filter((item) => item.id !== build.id));
    if (selectedId === build.id) {
      setSelectedId(queue.find((item) => item.id !== build.id)?.id ?? "");
    }
    setActionBuild(null);
    notify("Build cancelled", build.id, "danger");
  }

  function createPipeline() {
    if (pipelineName.trim().length < 3) return;
    setCreateOpen(false);
    notify(
      "Pipeline created",
      `${pipelineName.trim()} · ${pipelineBranch} · draft`,
    );
    setPipelineName("");
    setPipelineBranch("main");
  }

  const tabCounts: Partial<Record<BuildTab, number>> = {
    runs: allBuilds.length,
    pipelines: pipelines.length,
    artifacts: 6,
  };

  const header = (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand-soft text-brand">
          <Icon name="boxes" className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
            Builds
          </h1>
          <p className="mt-1 max-w-[640px] text-[12.5px] leading-relaxed text-muted">
            Build, test and package your application with automated pipelines,
            agent collaboration and quality gates.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" size="lg" onClick={() => setCreateOpen(true)}>
          <Icon name="plus" className="h-3.5 w-3.5" />
          Create Pipeline
        </Button>
        <div className="flex items-center">
          <Button size="lg" onClick={runBuild} disabled={submitting}>
            <Icon
              name={submitting ? "loader" : "play"}
              className={cn("h-3.5 w-3.5", submitting && "animate-spin")}
            />
            {submitting ? "Queueing…" : "Run Build"}
          </Button>
          <button
            type="button"
            onClick={() => setTab("pipelines")}
            aria-label="Choose a pipeline to run"
            className="ml-1 inline-flex h-9 w-8 items-center justify-center rounded-[10px] border border-line-strong bg-elevated text-muted transition-colors hover:bg-overlay hover:text-ink"
          >
            <Icon name="chevron-down" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {header}

      <div className="space-y-3">
        <BuildTabs active={tab} onChange={setTab} counts={tabCounts} />

        {tab === "overview" ? (
          <div className="space-y-3 pt-1">
            <BuildKpiStrip kpis={liveKpis} />

            <div className="grid gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,5fr)]">
              <RunBuildPanel
                request={request}
                onChange={updateRequest}
                onSubmit={runBuild}
                submitting={submitting}
              />
              <BuildQueueTable
                builds={filteredQueue}
                search={search}
                onSearch={setSearch}
                selectedId={selectedId}
                onSelect={(build) => setSelectedId(build.id)}
                onAction={setActionBuild}
              />
            </div>

            <div className="grid gap-3 xl:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]">
              <RecentBuilds
                builds={recent}
                onOpen={(build) => setDetailsBuild(build)}
                onViewAll={() => setTab("runs")}
              />
              {selected ? (
                <PipelineView
                  build={selected}
                  onViewDetails={() => setDetailsBuild(selected)}
                  onLogs={() => setLogsBuild(selected)}
                />
              ) : null}
            </div>
          </div>
        ) : null}

        {tab === "runs" ? (
          <div className="space-y-3 pt-1">
            <div className="grid gap-3 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
              <BuildRunsPanel
                builds={allBuilds}
                onSelect={(build) => setDetailsBuild(build)}
              />
              <ActivityFeed builds={allBuilds} />
            </div>
          </div>
        ) : null}

        {tab === "pipelines" ? (
          <div className="pt-1">
            <PipelinesPanel
              onRun={(pipelineId) => {
                const pipeline =
                  pipelines.find((item) => item.id === pipelineId) ?? pipelines[0];
                setRequest((current) => ({
                  ...current,
                  pipelineId,
                  branch: pipeline.branches[0],
                }));
                setTab("overview");
                notify("Pipeline selected", pipeline.name, "info");
              }}
              onSelectBuild={setDetailsBuild}
              currentBuild={selected}
            />
          </div>
        ) : null}

        {tab === "artifacts" ? (
          <div className="pt-1">
            <ArtifactsPanel />
          </div>
        ) : null}

        {tab === "configuration" ? (
          <div className="pt-1">
            <ConfigurationPanel />
          </div>
        ) : null}
      </div>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create pipeline"
        subtitle="A new pipeline starts as a draft until the first successful run."
        width={480}
        footer={
          <>
            <Button size="md" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={createPipeline}
              disabled={pipelineName.trim().length < 3}
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Create pipeline
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Pipeline name
            </span>
            <input
              value={pipelineName}
              onChange={(event) => setPipelineName(event.target.value)}
              placeholder="e.g. Customer Portal — Nightly Build"
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-3 text-[12px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
              Default branch
            </span>
            <input
              value={pipelineBranch}
              onChange={(event) => setPipelineBranch(event.target.value)}
              className="h-9 w-full rounded-lg border border-line bg-elevated/60 px-3 font-mono text-[11.5px] text-ink outline-none transition-colors focus:border-brand/60"
            />
          </label>
          <div className="rounded-lg border border-brand/25 bg-brand-soft px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-brand">
              <Icon name="info" className="h-3.5 w-3.5" />
              Pipeline as code
            </p>
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
              The pipeline is stored as YAML in the repository. Editing it here
              creates a draft pull request against {pipelineBranch || "main"}.
            </p>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(detailsBuild)}
        onClose={() => setDetailsBuild(null)}
        title={detailsBuild ? detailsBuild.id : "Build"}
        subtitle={detailsBuild?.pipeline}
        width={620}
        footer={
          <>
            <Button size="md" onClick={() => setDetailsBuild(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                if (detailsBuild) {
                  setLogsBuild(detailsBuild);
                  setDetailsBuild(null);
                }
              }}
            >
              <Icon name="terminal" className="h-3.5 w-3.5" />
              View logs
            </Button>
          </>
        }
      >
        {detailsBuild ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Status", statusMeta[detailsBuild.status].label],
                ["Branch", detailsBuild.branch],
                ["Duration", detailsBuild.duration],
                ["Artifacts", String(detailsBuild.artifacts)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border border-line bg-elevated/40 px-2.5 py-2"
                >
                  <p className="text-[9px] uppercase tracking-wide text-subtle">
                    {label}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10.5px] font-medium text-ink">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-line">
              {(detailsBuild.stages.length
                ? detailsBuild.stages
                : pipelines[0].stages.map((stage, index) => ({
                    id: `${stage}-${index}`,
                    label: stage,
                    icon: "check",
                    state: "done" as const,
                    duration: "—",
                  }))
              ).map((stage) => (
                <div
                  key={stage.id}
                  className="flex items-center gap-2.5 border-b border-line px-3 py-1.5 last:border-b-0"
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                      stage.state === "done"
                        ? "border-success/30 bg-success-soft text-success"
                        : stage.state === "running"
                          ? "border-brand/40 bg-brand-soft text-brand"
                          : "border-line bg-elevated text-subtle",
                    )}
                  >
                    <Icon
                      name={
                        stage.state === "done"
                          ? "check"
                          : stage.state === "running"
                            ? "loader"
                            : "clock"
                      }
                      className={cn(
                        "h-2.5 w-2.5",
                        stage.state === "running" && "animate-spin",
                      )}
                    />
                  </span>
                  <span className="flex-1 text-[11px] text-muted">{stage.label}</span>
                  <span className="font-mono text-[9px] text-subtle">
                    {stage.duration}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-line bg-elevated/30 px-3 py-2 font-mono text-[9.5px] text-subtle">
              <span>commit {detailsBuild.commit}</span>
              <span>triggered by {detailsBuild.trigger.name}</span>
              <span>started {detailsBuild.started}</span>
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(logsBuild)}
        onClose={() => setLogsBuild(null)}
        title={logsBuild ? `Logs · ${logsBuild.id}` : "Logs"}
        subtitle={logsBuild?.pipeline}
        width={720}
        footer={
          <Button size="md" onClick={() => setLogsBuild(null)}>
            Close
          </Button>
        }
      >
        {logsBuild ? (
          <pre className="max-h-[340px] overflow-auto rounded-lg border border-line bg-base p-3 font-mono text-[10.5px] leading-relaxed text-muted">
            {[
              `[11:20:04] Running pipeline ${logsBuild.pipeline}`,
              `[11:20:04] branch ${logsBuild.branch} · commit ${logsBuild.commit}`,
              "[11:20:05] checkout ................ done (12s)",
              "[11:20:17] install dependencies ..... done (48s)",
              "[11:21:05] build ................... done (1m 24s)",
              "[11:22:29] unit tests .............. done (2m 11s) · 214 passed",
              logsBuild.status === "failed"
                ? "[11:24:42] integration tests ....... FAILED · 2 assertions\n[11:24:42]   expected 200, received 502 on /api/orders\n[11:24:43] build stopped with exit code 1"
                : logsBuild.status === "running"
                  ? "[11:24:40] code analysis ........... running · 38s elapsed\n[11:24:52] security scan ........... queued\n[11:24:52] package ................. queued"
                  : "[11:24:40] code analysis ........... done (44s)\n[11:25:24] security scan ........... done (31s) · 0 findings\n[11:25:55] package ................. done (16s) · 3 artifacts",
              logsBuild.status === "running"
                ? "[11:26:11] still running · awaiting code analysis"
                : `[11:26:11] finished · ${logsBuild.duration}`,
            ].join("\n")}
          </pre>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(actionBuild)}
        onClose={() => setActionBuild(null)}
        title={actionBuild ? actionBuild.id : "Build actions"}
        subtitle={actionBuild?.pipeline}
        width={420}
        footer={
          <Button size="md" onClick={() => setActionBuild(null)}>
            Close
          </Button>
        }
      >
        {actionBuild ? (
          <div className="space-y-1">
            {[
              {
                label: "View logs",
                icon: "terminal",
                onClick: () => {
                  setLogsBuild(actionBuild);
                  setActionBuild(null);
                },
              },
              {
                label: "View details",
                icon: "eye",
                onClick: () => {
                  setDetailsBuild(actionBuild);
                  setActionBuild(null);
                },
              },
              {
                label: "Re-run this build",
                icon: "refresh",
                onClick: () => rerun(actionBuild),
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
              onClick={() => cancelBuild(actionBuild)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-danger transition-colors hover:bg-danger-soft"
            >
              <Icon name="x" className="h-3.5 w-3.5" />
              Cancel build
            </button>
          </div>
        ) : null}
      </Dialog>

      <div className="sr-only" role="status" aria-live="polite">
        {runningCount} builds running
      </div>

      <ToastViewport toast={toast} onDismiss={dismissToast} />
    </>
  );
}
