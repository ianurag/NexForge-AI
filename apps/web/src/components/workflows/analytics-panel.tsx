"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { PanelHeader } from "@/components/ui/card";
import { ExecutionChart } from "./execution-chart";
import type { TrendRange, Workflow } from "./data";

const stats = [
  {
    id: "success",
    label: "Success rate",
    value: "96.8%",
    delta: "+2.4 pp",
    good: true,
    icon: "check-circle",
    tone: "text-success border-success/25 bg-success-soft",
  },
  {
    id: "duration",
    label: "Avg. run duration",
    value: "52m 18s",
    delta: "+6m 04s",
    good: false,
    icon: "clock",
    tone: "text-warn border-warn/25 bg-warn-soft",
  },
  {
    id: "runs",
    label: "Executions",
    value: "148",
    delta: "+16.4%",
    good: true,
    icon: "play",
    tone: "text-brand border-brand/25 bg-brand-soft",
  },
  {
    id: "spend",
    label: "AI spend",
    value: "$1,284.60",
    delta: "-4.1%",
    good: true,
    icon: "circle-dollar",
    tone: "text-accent border-accent/25 bg-accent/10",
  },
];

const failures = [
  { id: "f-1", label: "Flaky test suite", count: 2, pct: 33 },
  { id: "f-2", label: "Missing environment variable", count: 1, pct: 17 },
  { id: "f-3", label: "Build timeout", count: 1, pct: 17 },
  { id: "f-4", label: "Approval window expired", count: 1, pct: 17 },
  { id: "f-5", label: "Other", count: 1, pct: 17 },
];

export function AnalyticsPanel({ workflows }: { workflows: Workflow[] }) {
  const [range, setRange] = useState<TrendRange>("30d");
  const rated = workflows
    .filter((w) => w.successRate !== null)
    .slice(0, 5);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.id} className="nf-card p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-muted">{stat.label}</p>
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-md border",
                  stat.tone,
                )}
              >
                <Icon name={stat.icon} className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-1.5 text-[21px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
              {stat.value}
            </p>
            <p className="mt-1.5 text-[10.5px]">
              <span
                className={cn(
                  "font-medium",
                  stat.good ? "text-success" : "text-warn",
                )}
              >
                {stat.delta}
              </span>
              <span className="ml-1 text-subtle">vs. previous period</span>
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-12">
        <section className="nf-card xl:col-span-8">
          <PanelHeader
            icon="bar-chart"
            title="Execution Trend"
            subtitle="Runs by outcome over time"
          />
          <ExecutionChart range={range} onRangeChange={setRange} height={264} />
        </section>

        <div className="flex flex-col gap-3 xl:col-span-4">
          <section className="nf-card">
            <PanelHeader
              icon="gauge"
              title="Success by Workflow"
              subtitle="Last 30 days"
              compact
            />
            <div className="space-y-2.5 px-4 pb-3.5 pt-1">
              {rated.map((workflow) => (
                <div key={workflow.id}>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="truncate text-[11px] text-muted">{workflow.name}</p>
                    <span className="shrink-0 font-mono text-[10.5px] text-ink tnum">
                      {workflow.successRate}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-elevated">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        (workflow.successRate ?? 0) >= 97
                          ? "bg-chart-4"
                          : (workflow.successRate ?? 0) >= 95
                            ? "bg-brand"
                            : "bg-warn",
                      )}
                      style={{ width: `${workflow.successRate ?? 0}%` }}
                    />
                  </div>
                </div>
              ))}

              {rated.length === 0 ? (
                <p className="py-2 text-[11px] text-subtle">
                  No published workflows to rate yet.
                </p>
              ) : null}
            </div>
          </section>

          <section className="nf-card flex-1">
            <PanelHeader
              icon="alert-triangle"
              title="Top Failure Reasons"
              subtitle="6 failures · last 30 days"
              compact
            />
            <div className="space-y-2 px-4 pb-3.5 pt-1">
              {failures.map((failure) => (
                <div key={failure.id} className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[10.5px] text-muted">{failure.label}</p>
                      <span className="shrink-0 font-mono text-[10px] text-subtle tnum">
                        {failure.count}
                      </span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-danger/70"
                        style={{ width: `${failure.pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
