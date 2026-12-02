"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  agentRows,
  costBreakdown,
  costByPhase,
  coverageRows,
  deliveryRows,
  qualityRows,
  releasesByEnv,
  requirementRows,
} from "./data";
import { CostBars } from "./charts";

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

function DataTable({
  head,
  rows,
  widths,
}: {
  head: string[];
  rows: (string | number | React.ReactNode)[][];
  widths: string[];
}) {
  return (
    <div className="overflow-x-auto border-t border-line">
      <table className="w-full min-w-[520px] table-fixed border-collapse text-left">
        <thead>
          <tr className="border-b border-line bg-elevated/20 text-[9.5px] font-medium text-subtle">
            {head.map((label, index) => (
              <th
                key={label}
                className={cn(
                  "py-1.5 font-medium",
                  index === 0 ? "pl-4 pr-1.5" : "px-1.5",
                  index === head.length - 1 && "pr-4 text-right",
                )}
                style={{ width: widths[index] }}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="transition-colors hover:bg-elevated/25">
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={cn(
                    "py-2 text-[10.5px]",
                    cellIndex === 0
                      ? "pl-4 pr-1.5 font-medium text-ink"
                      : "px-1.5 text-muted",
                    cellIndex === row.length - 1 && "pr-4 text-right tnum",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DeliveryPanel() {
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Panel
        icon="rocket"
        title="Delivery velocity by week"
        subtitle="Releases, requirements and lead time"
      >
        <DataTable
          head={["Week", "Releases", "Requirements", "Lead time", "Acceptance", "Rework"]}
          widths={["18%", "14%", "20%", "18%", "16%", "14%"]}
          rows={deliveryRows.map((row) => [
            row.week,
            row.releases,
            row.requirements,
            <span key="lt" className="font-mono">
              {row.leadTime}
            </span>,
            <span key="acc" className="text-success">
              {row.acceptance}
            </span>,
            <span key="rw" className="text-warn">
              {row.rework}
            </span>,
          ])}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-[10px] text-subtle">
          <span>6 releases · 128 requirements · median lead time 4.9 days</span>
          <span className="font-mono">baseline 12.5 days</span>
        </div>
      </Panel>

      <Panel icon="gauge" title="Delivery health" subtitle="Current window">
        <div className="space-y-2.5 border-t border-line px-4 py-3">
          {[
            ["Release cadence", 92, "6 releases / 30d"],
            ["Lead time vs baseline", 88, "4.9d vs 12.5d"],
            ["First-pass acceptance", 96, "122 of 128"],
            ["Rework ratio", 74, "3.8% of scope"],
            ["Predictability", 81, "σ 0.6 days"],
          ].map(([label, value, detail]) => (
            <div key={String(label)}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-muted">{label}</span>
                <span className="font-mono text-[9.5px] text-subtle tnum">
                  {detail}
                </span>
              </div>
              <Progress
                value={Number(value)}
                tone={Number(value) >= 85 ? "success" : "brand"}
                height={5}
                className="mt-1"
                label={String(label)}
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        icon="layers"
        title="Stage durations"
        subtitle="Median minutes per stage across the window"
        className="xl:col-span-2"
      >
        <div className="grid grid-cols-2 divide-line border-t border-line sm:grid-cols-3 lg:grid-cols-6 lg:divide-x">
          {[
            ["Requirements", "42m", "G1 gate"],
            ["Architecture", "38m", "G2 gate"],
            ["Design", "26m", "—"],
            ["Build", "18m", "—"],
            ["Test", "34m", "G3 gate"],
            ["Deploy", "12m", "G4 gate"],
          ].map(([stage, time, gate]) => (
            <div key={stage} className="px-3 py-2.5">
              <p className="text-[9px] uppercase tracking-wide text-subtle">{stage}</p>
              <p className="mt-0.5 text-[14px] font-semibold text-ink tnum">{time}</p>
              <p className="text-[9px] text-subtle">{gate}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function RequirementsPanel() {
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Panel
        icon="target"
        title="Requirement coverage by phase"
        subtitle="Approved and verified against the baseline"
      >
        <DataTable
          head={["Phase", "Total", "Approved", "Verified", "Coverage"]}
          widths={["32%", "14%", "16%", "16%", "22%"]}
          rows={requirementRows.map((row) => [
            row.phase,
            row.total,
            row.approved,
            row.verified,
            <span key="cov" className="inline-flex items-center gap-2">
              <span className="h-1 w-16 overflow-hidden rounded-full bg-elevated">
                <span
                  className="block h-full rounded-full bg-success"
                  style={{ width: `${row.coverage}%` }}
                />
              </span>
              <span className="text-[9.5px] text-muted">{row.coverage}%</span>
            </span>,
          ])}
        />
      </Panel>

      <Panel
        icon="link"
        title="Traceability sample"
        subtitle="Requirement → test evidence"
        action={
          <Badge tone="success" dot>
            87% covered
          </Badge>
        }
      >
        <ul className="divide-y divide-line border-t border-line">
          {coverageRows.map((row) => (
            <li key={row.label} className="flex items-center gap-2 px-4 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[10.5px] text-ink">
                  {row.label}
                </span>
                <span className="font-mono text-[9px] text-subtle">
                  {row.passed} / {row.tests} tests passing
                </span>
              </span>
              <Badge
                tone={row.status === "Verified" ? "success" : "warn"}
                className="shrink-0 px-1.5 py-[2px] text-[9px]"
              >
                {row.status}
              </Badge>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function QualityPanel() {
  const passed = qualityRows.filter((row) => row.passed).length;
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
      <Panel
        icon="shield-check"
        title="Quality gates"
        subtitle="Thresholds enforced before a release is authorised"
        action={
          <Badge tone={passed === qualityRows.length ? "success" : "warn"} dot>
            {passed}/{qualityRows.length} passing
          </Badge>
        }
      >
        <div className="divide-y divide-line border-t border-line">
          {qualityRows.map((row) => (
            <div key={row.gate} className="flex items-center gap-2 px-4 py-2">
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                  row.passed
                    ? "border-success/40 bg-success-soft text-success"
                    : "border-danger/40 bg-danger-soft text-danger",
                )}
              >
                <Icon
                  name={row.passed ? "check" : "x"}
                  className="h-2.5 w-2.5"
                  strokeWidth={2.6}
                />
              </span>
              <span className="min-w-0 flex-1 truncate text-[10.5px] text-muted">
                {row.gate}
              </span>
              <span className="shrink-0 font-mono text-[9.5px] text-subtle">
                {row.actual} / {row.target}
              </span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel icon="activity" title="Defect trend" subtitle="Open vs. resolved">
        <div className="space-y-2.5 border-t border-line px-4 py-3">
          {[
            ["P1 defects", 2, 1],
            ["P2 defects", 6, 4],
            ["P3 defects", 14, 11],
            ["Flaky tests", 5, 2],
          ].map(([label, open, resolved]) => (
            <div key={String(label)} className="flex items-center gap-2">
              <span className="min-w-0 flex-1 text-[10.5px] text-muted">{label}</span>
              <span className="rounded bg-danger-soft px-1.5 py-[1px] text-[9px] font-medium text-danger tnum">
                {open} open
              </span>
              <span className="rounded bg-success-soft px-1.5 py-[1px] text-[9px] font-medium text-success tnum">
                {resolved} fixed
              </span>
            </div>
          ))}
          <div className="rounded-lg border border-warn/25 bg-warn-soft px-2.5 py-2">
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-warn">
              <Icon name="alert-triangle" className="h-3 w-3" />
              Release note
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
              One P1 defect is open against REQ-017. Release v2.2.2 is blocked until
              it is triaged.
            </p>
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function CostPanel() {
  const total = costBreakdown.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <Panel
        icon="coins"
        title="Cost by SDLC phase"
        subtitle="Token, compute and tooling spend"
      >
        <div className="px-3 py-3">
          <CostBars data={costByPhase} />
        </div>
        <div className="grid grid-cols-3 divide-x divide-line border-t border-line">
          {[
            ["Per release", "$720", "median"],
            ["Per requirement", "$34", "average"],
            ["vs. baseline", "-62%", "manual estimate"],
          ].map(([label, value, hint]) => (
            <div key={label} className="px-3 py-2">
              <p className="text-[9px] uppercase tracking-wide text-subtle">{label}</p>
              <p className="mt-0.5 text-[13px] font-semibold text-ink tnum">{value}</p>
              <p className="text-[9px] text-subtle">{hint}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel icon="circle-dollar" title="Cost composition" subtitle="Where the budget went">
        <div className="space-y-2.5 border-t border-line px-4 py-3">
          {costBreakdown.map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-muted">{item.label}</span>
                <span className="font-mono text-[9.5px] text-subtle tnum">
                  ${item.value.toLocaleString()} ·{" "}
                  {Math.round((item.value / total) * 100)}%
                </span>
              </div>
              <Progress
                value={Math.round((item.value / total) * 100)}
                tone={item.tone === "muted" ? "neutral" : item.tone}
                height={5}
                className="mt-1"
                label={item.label}
              />
            </div>
          ))}
          <div className="flex items-center justify-between gap-2 border-t border-line pt-2">
            <span className="text-[10.5px] font-medium text-ink">Total</span>
            <span className="font-mono text-[11px] font-semibold text-ink tnum">
              ${total.toLocaleString()}
            </span>
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function AgentsPanel() {
  return (
    <Panel
      icon="bot"
      title="Agent performance"
      subtitle="Usage, success rate and execution time by agent"
    >
      <DataTable
        head={["Agent", "Runs", "Success", "Tokens", "Time", "Cost"]}
        widths={["28%", "12%", "14%", "14%", "16%", "16%"]}
        rows={agentRows.map((row) => [
          row.agent,
          row.runs,
          <span key="s" className={row.success >= 96 ? "text-success" : "text-warn"}>
            {row.success}%
          </span>,
          <span key="t" className="font-mono">
            {row.tokens}
          </span>,
          <span key="tm" className="font-mono">
            {row.time}
          </span>,
          `$${row.cost.toLocaleString()}`,
        ])}
      />
    </Panel>
  );
}

export function ReleasesPanel({
  onOpen,
}: {
  onOpen: (releaseId: string) => void;
}) {
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <Panel icon="shield-check" title="Releases by environment" subtitle="30-day window">
        <div className="space-y-2.5 border-t border-line px-4 py-3">
          {releasesByEnv.map((row) => (
            <div key={row.env}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-muted">{row.env}</span>
                <span className="font-mono text-[9.5px] text-subtle tnum">
                  {row.success}/{row.count} successful
                </span>
              </div>
              <Progress
                value={Math.round((row.success / row.count) * 100)}
                tone={row.success === row.count ? "success" : "danger"}
                height={5}
                className="mt-1"
                label={row.env}
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        icon="clipboard-check"
        title="Release evidence pack"
        subtitle="Artifacts attached to each release"
      >
        <div className="divide-y divide-line border-t border-line">
          {[
            ["RLS-054", "8 artifacts · 4 approvals · SBOM", "Complete"],
            ["RLS-053", "6 artifacts · 3 approvals · SBOM", "Complete"],
            ["RLS-052", "9 artifacts · 4 approvals · SBOM", "Complete"],
            ["RLS-051", "5 artifacts · 3 approvals", "Complete"],
            ["RLS-050", "4 artifacts · failed gate", "Incomplete"],
          ].map(([id, detail, status]) => (
            <button
              key={id}
              type="button"
              onClick={() => onOpen(id)}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left transition-colors hover:bg-elevated/30"
            >
              <span className="w-[64px] shrink-0 font-mono text-[9.5px] font-medium text-ink">
                {id}
              </span>
              <span className="min-w-0 flex-1 truncate text-[10px] text-muted">
                {detail}
              </span>
              <Badge
                tone={status === "Complete" ? "success" : "danger"}
                dot
                className="shrink-0 px-1.5 py-[2px] text-[9px]"
              >
                {status}
              </Badge>
              <Icon name="chevron-right" className="h-3 w-3 shrink-0 text-subtle" />
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );
}
