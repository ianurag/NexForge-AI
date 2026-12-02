"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  pipelines,
  recentActivity,
  statusMeta,
  artifacts,
  type Build,
} from "./data";

export function PipelinesPanel({
  onRun,
  onSelectBuild,
  currentBuild,
}: {
  onRun: (pipelineId: string) => void;
  onSelectBuild: (build: Build) => void;
  currentBuild: Build;
}) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {pipelines.map((pipeline) => (
          <article
            key={pipeline.id}
            className="nf-card flex flex-col p-3.5 transition-colors hover:border-line-strong"
          >
            <div className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
                <Icon name={pipeline.icon} className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[12px] font-semibold text-ink">
                  {pipeline.name}
                </h3>
                <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-subtle">
                  {pipeline.description}
                </p>
              </div>
              <Badge
                tone={pipeline.status === "active" ? "success" : "warn"}
                dot
                className="shrink-0"
              >
                {pipeline.status === "active" ? "Active" : "Paused"}
              </Badge>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1">
              {pipeline.stages.slice(0, 5).map((stage) => (
                <span
                  key={stage}
                  className="rounded border border-line bg-elevated/50 px-1.5 py-0.5 text-[9px] text-muted"
                >
                  {stage}
                </span>
              ))}
            </div>

            <dl className="mt-2.5 grid grid-cols-3 gap-2 border-t border-line pt-2">
              {[
                ["Runs", String(pipeline.runs)],
                ["Success", `${pipeline.successRate}%`],
                ["Avg", pipeline.avgDuration],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[9px] uppercase tracking-wide text-subtle">
                    {label}
                  </dt>
                  <dd className="mt-0.5 truncate font-mono text-[10px] text-ink tnum">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onRun(pipeline.id)}
                className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-brand/30 bg-brand-soft text-[10.5px] font-medium text-brand transition-colors hover:bg-brand/15"
              >
                <Icon name="play" className="h-3 w-3" />
                Run
              </button>
              <button
                type="button"
                onClick={() => onSelectBuild(currentBuild)}
                className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-line bg-elevated/50 text-[10.5px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <Icon name="eye" className="h-3 w-3" />
                Details
              </button>
            </div>

            <p className="mt-1.5 truncate text-[9px] text-subtle">
              Last run {pipeline.lastRun} · {pipeline.artifacts} artifacts
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ArtifactsPanel() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      artifacts.filter(
        (artifact) =>
          artifact.name.toLowerCase().includes(query.toLowerCase()) ||
          artifact.build.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  return (
    <section className="nf-card min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex items-start gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
            <Icon name="boxes" className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div>
            <h2 className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
              Build Artifacts
            </h2>
            <p className="mt-0.5 text-[11px] text-muted">
              Immutable outputs with digests and attestations
            </p>
          </div>
        </div>
        <div className="relative min-w-[160px]">
          <Icon
            name="search"
            className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search artifacts…"
            aria-label="Search artifacts"
            className="h-7 w-full rounded-lg border border-line bg-elevated/60 pl-7 pr-2 text-[11px] text-ink outline-none placeholder:text-subtle focus:border-brand/60"
          />
        </div>
      </div>

      <div className="grid gap-2 border-t border-line p-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((artifact) => (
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
                <p className="truncate text-[10.5px] font-medium text-ink" title={artifact.name}>
                  {artifact.name}
                </p>
                <p className="truncate font-mono text-[9px] text-subtle">
                  {artifact.digest}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Download ${artifact.name}`}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-subtle transition-colors hover:bg-overlay hover:text-ink"
              >
                <Icon name="download" className="h-3 w-3" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-1.5">
              <span className="font-mono text-[9px] text-muted">
                {artifact.build} · {artifact.size}
              </span>
              <span className="text-[9px] text-subtle">{artifact.created}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ConfigurationPanel() {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <section className="nf-card p-4">
        <h2 className="text-[13px] font-semibold text-ink">Build defaults</h2>
        <p className="mt-0.5 text-[11px] text-muted">
          Applied to every pipeline unless the pipeline overrides them.
        </p>
        <div className="mt-3 space-y-2">
          {[
            ["Runner pool", "linux-x64 · 4 vCPU / 16 GB", "server"],
            ["Concurrency", "4 parallel builds per project", "layers"],
            ["Timeout", "30 minutes per build", "clock"],
            ["Artifact retention", "90 days, then archived to cold storage", "boxes"],
            ["Cache", "Dependency cache enabled · 12.4 GB", "database"],
            ["Branch protection", "main and release/* require a green build", "shield"],
          ].map(([label, detail, icon]) => (
            <div
              key={label}
              className="flex items-start gap-2.5 rounded-lg border border-line bg-elevated/30 px-2.5 py-2"
            >
              <Icon name={icon} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-subtle" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-ink">{label}</p>
                <p className="text-[10px] text-subtle">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="nf-card p-4">
        <h2 className="text-[13px] font-semibold text-ink">Quality gates</h2>
        <p className="mt-0.5 text-[11px] text-muted">
          A build fails when a gate threshold is breached.
        </p>
        <div className="mt-3 space-y-2.5">
          {[
            ["Unit test coverage", 82, 80, "success"],
            ["Type coverage", 96, 95, "success"],
            ["Dependency freshness", 64, 70, "warn"],
            ["Bundle budget", 91, 90, "success"],
          ].map(([label, value, target, tone]) => (
            <div key={String(label)}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-muted">{label}</span>
                <span className="font-mono text-[9.5px] text-subtle tnum">
                  {value}% / {target}%
                </span>
              </div>
              <Progress
                value={Number(value)}
                tone={tone as "success" | "warn"}
                className="mt-1"
              />
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
          <p className="text-[10px] font-medium text-ink">Pinned toolchain</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {["Node 22.11", "pnpm 9.12", "Postgres 16", "Docker 27"].map((tool) => (
              <span
                key={tool}
                className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[9px] text-subtle"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function BuildRunsPanel({
  builds,
  onSelect,
}: {
  builds: Build[];
  onSelect: (build: Build) => void;
}) {
  return (
    <section className="nf-card min-w-0">
      <div className="flex items-center justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="play" className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-[13px] font-semibold text-ink">Build runs</h2>
        </div>
        <Badge tone="brand" dot>
          {builds.length} in window
        </Badge>
      </div>

      <div className="divide-y divide-line border-t border-line">
        {builds.map((build) => {
          const meta = statusMeta[build.status];
          return (
            <button
              key={build.id}
              type="button"
              onClick={() => onSelect(build)}
              className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5 text-left transition-colors hover:bg-elevated/30"
            >
              <span className="w-[68px] shrink-0 font-mono text-[9.5px] font-medium text-ink">
                {build.id}
              </span>
              <span className="min-w-[150px] flex-1 truncate text-[10.5px] text-muted">
                {build.pipeline}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[9px] text-subtle">
                <Icon name="git-branch" className="h-2.5 w-2.5" />
                {build.branch}
              </span>
              <Badge tone={meta.tone} dot className="shrink-0 px-1.5 py-[2px] text-[9px]">
                {meta.label}
              </Badge>
              <span className="w-[52px] shrink-0 text-right font-mono text-[9.5px] text-muted tnum">
                {build.duration}
              </span>
              <span className="hidden w-[104px] shrink-0 text-right text-[9px] text-subtle sm:block">
                {build.started}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function ActivityFeed({ builds }: { builds: Build[] }) {
  return (
    <section className="nf-card">
      <div className="flex items-center justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="activity" className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-[13px] font-semibold text-ink">Recent activity</h2>
        </div>
      </div>
      <ul className="divide-y divide-line border-t border-line">
        {recentActivity.map((event) => (
          <li key={event.id} className="flex items-start gap-2.5 px-4 py-2">
            <span
              className={cn(
                "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                event.status === "success"
                  ? "bg-success"
                  : event.status === "failed"
                    ? "bg-danger"
                    : "bg-brand",
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10.5px] text-muted">{event.message}</p>
              <p className="font-mono text-[9px] text-subtle">
                {event.build} · {event.time}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
