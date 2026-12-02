"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { activityData, type DeploymentRow, type DeployStatus } from "./data";

const statusMeta: Record<
  DeployStatus,
  { label: string; tone: "success" | "danger" | "brand" | "warn" }
> = {
  success: { label: "Success", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  "in-progress": { label: "In Progress", tone: "brand" },
  queued: { label: "Queued", tone: "warn" },
};

const envTone: Record<DeploymentRow["environment"], string> = {
  Production: "border-brand/25 bg-brand-soft text-brand",
  Staging: "border-accent/25 bg-accent/10 text-accent",
  Development: "border-line bg-elevated text-muted",
};

export function RecentDeployments({
  rows,
  onViewAll,
  onAction,
}: {
  rows: DeploymentRow[];
  onViewAll: () => void;
  onAction: (row: DeploymentRow) => void;
}) {
  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="file-text" className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-[13px] font-semibold text-ink">Recent Deployments</h2>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-[10.5px] font-medium text-brand transition-colors hover:text-brand-strong"
        >
          View All
          <Icon name="arrow-right" className="h-3 w-3" />
        </button>
      </div>

      <div className="flex-1 overflow-x-auto border-t border-line">
        <table className="w-full min-w-[520px] table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-[9.5px] font-medium text-subtle">
              <th className="w-[74px] px-3 py-1.5 font-medium">Release</th>
              <th className="w-[66px] px-1.5 py-1.5 font-medium">Version</th>
              <th className="w-[96px] px-1.5 py-1.5 font-medium">Environment</th>
              <th className="w-[104px] px-1.5 py-1.5 font-medium">Status</th>
              <th className="px-1.5 py-1.5 font-medium">Deployed At</th>
              <th className="w-9 px-1.5 py-1.5 pr-3 text-right font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => {
              const meta = statusMeta[row.status];
              return (
                <tr
                  key={row.id}
                  className="group transition-colors hover:bg-elevated/25"
                >
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-[9.5px] font-medium text-ink">
                    {row.id}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2 font-mono text-[9.5px] text-muted">
                    {row.version}
                  </td>
                  <td className="px-1.5 py-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-md border px-1.5 py-[2px] text-[9px] font-medium",
                        envTone[row.environment],
                      )}
                    >
                      {row.environment}
                    </span>
                  </td>
                  <td className="px-1.5 py-2">
                    <Badge
                      tone={meta.tone}
                      className="gap-1 whitespace-nowrap px-1.5 py-[2px] text-[9px]"
                    >
                      {row.status === "in-progress" ? (
                        <Icon name="loader" className="h-2.5 w-2.5 shrink-0 animate-spin" />
                      ) : row.status === "success" ? (
                        <Icon name="check-circle" className="h-2.5 w-2.5 shrink-0" />
                      ) : (
                        <Icon name="x" className="h-2.5 w-2.5 shrink-0" />
                      )}
                      {meta.label}
                    </Badge>
                  </td>
                  <td className="truncate px-1.5 py-2 text-[9.5px] text-muted">
                    {row.deployedAt}
                  </td>
                  <td className="px-1.5 py-2 pr-3 text-right">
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
    </section>
  );
}

export function DeploymentActivity() {
  const [range, setRange] = useState("30");
  const [hover, setHover] = useState<number | null>(null);

  const days =
    range === "7"
      ? activityData.slice(-7)
      : range === "14"
        ? activityData.slice(-14)
        : activityData;

  const max = Math.max(...days.map((d) => d.success + d.failed + d.running), 1);
  const yMax = Math.max(2, Math.ceil(max / 2) * 2);
  const ticks = Array.from({ length: yMax + 1 }, (_, index) => index).filter(
    (tick) => tick % Math.max(1, yMax / 4) === 0 || tick === yMax,
  );

  const totalSuccess = days.reduce((sum, d) => sum + d.success, 0);
  const totalFailed = days.reduce((sum, d) => sum + d.failed, 0);
  const labelEvery = days.length > 14 ? 4 : days.length > 7 ? 2 : 1;
  const chartHeight = 150;

  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="bar-chart" className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-[13px] font-semibold text-ink">Deployment Activity</h2>
        </div>
        <select
          value={range}
          onChange={(event) => setRange(event.target.value)}
          aria-label="Activity range"
          className="h-6 rounded-md border border-line bg-elevated/60 px-1.5 text-[10px] text-muted outline-none focus:border-brand/60"
        >
          <option value="7">Last 7 Days</option>
          <option value="14">Last 14 Days</option>
          <option value="30">Last 30 Days</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3 px-4 pb-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
          <span className="h-2 w-2 rounded-[2px] bg-success" />
          Success ({totalSuccess})
        </span>
        <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
          <span className="h-2 w-2 rounded-[2px] bg-danger" />
          Failed ({totalFailed})
        </span>
      </div>

      <div className="flex flex-1 items-center px-3 pb-3">
        <div className="relative w-full" style={{ height: chartHeight }}>
          {ticks.map((tick) => (
            <span
              key={`grid-${tick}`}
              aria-hidden
              className="absolute left-6 right-0 border-t border-line/60"
              style={{ bottom: `${(tick / yMax) * 100}%` }}
            />
          ))}

          {ticks.map((tick) => (
            <span
              key={`label-${tick}`}
              className="absolute left-0 w-5 -translate-y-1/2 text-right font-mono text-[9px] leading-none text-subtle tnum"
              style={{ bottom: `${(tick / yMax) * 100}%` }}
            >
              {tick}
            </span>
          ))}

          <div className="absolute inset-y-0 left-6 right-0 flex items-end gap-[2px]">
            {days.map((day, index) => {
              const total = day.success + day.failed + day.running;
              return (
                <div
                  key={day.day}
                  className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  onMouseEnter={() => setHover(index)}
                  onMouseLeave={() => setHover(null)}
                >
                  <div className="flex w-full max-w-[10px] flex-col justify-end gap-[1px]">
                    {day.failed > 0 ? (
                      <span
                        className="w-full rounded-t-[1px] bg-danger"
                        style={{ height: `${(day.failed / yMax) * chartHeight}px` }}
                      />
                    ) : null}
                    {day.running > 0 ? (
                      <span
                        className="w-full bg-warn"
                        style={{ height: `${(day.running / yMax) * chartHeight}px` }}
                      />
                    ) : null}
                    <span
                      className={cn(
                        "w-full rounded-t-[2px] bg-success transition-opacity",
                        hover !== null && hover !== index && "opacity-50",
                      )}
                      style={{ height: `${(day.success / yMax) * chartHeight}px` }}
                    />
                  </div>

                  {hover === index ? (
                    <div
                      className={cn(
                        "pointer-events-none absolute bottom-full z-10 mb-1 w-[112px] rounded-lg border border-line-strong bg-overlay p-2 shadow-pop",
                        index < 3
                          ? "left-0"
                          : index > days.length - 4
                            ? "right-0"
                            : "left-1/2 -translate-x-1/2",
                      )}
                    >
                      <p className="text-[9px] font-medium uppercase tracking-wide text-subtle">
                        {day.day}
                      </p>
                      <p className="mt-0.5 flex items-center justify-between gap-2 text-[10px]">
                        <span className="text-muted">Success</span>
                        <span className="font-mono text-ink tnum">{day.success}</span>
                      </p>
                      <p className="flex items-center justify-between gap-2 text-[10px]">
                        <span className="text-muted">Failed</span>
                        <span className="font-mono text-ink tnum">{day.failed}</span>
                      </p>
                      <p className="flex items-center justify-between gap-2 border-t border-line pt-0.5 text-[10px]">
                        <span className="text-subtle">Total</span>
                        <span className="font-mono font-medium text-ink tnum">
                          {total}
                        </span>
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex justify-between px-3 pb-2.5 pl-9">
        {days
          .filter((_, index) => index % labelEvery === 0 || index === days.length - 1)
          .map((day) => (
            <span key={day.day} className="font-mono text-[8.5px] text-subtle">
              {day.day}
            </span>
          ))}
      </div>
    </section>
  );
}

export function QuickActions({
  onCreate,
  onDeploy,
  onManage,
  onApprovals,
  onSettings,
}: {
  onCreate: () => void;
  onDeploy: () => void;
  onManage: () => void;
  onApprovals: () => void;
  onSettings: () => void;
}) {
  const Actions = [
    { label: "Create Release", icon: "plus", onClick: onCreate },
    { label: "Deploy to Environment", icon: "play", onClick: onDeploy },
    { label: "Manage Environments", icon: "layers", onClick: onManage },
    { label: "View Approvals", icon: "shield", onClick: onApprovals },
    { label: "Deployment Settings", icon: "settings", onClick: onSettings },
  ];

  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-center gap-2.5 px-4 pb-2.5 pt-3.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
          <Icon name="zap" className="h-3.5 w-3.5" />
        </span>
        <h2 className="text-[13px] font-semibold text-ink">Quick Actions</h2>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3">
        {Actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            className="group flex items-center gap-2.5 rounded-lg border border-line bg-elevated/30 px-2.5 py-2 text-left transition-colors hover:border-line-strong hover:bg-elevated"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-subtle transition-colors group-hover:text-brand">
              <Icon name={action.icon} className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-ink">
              {action.label}
            </span>
            <Icon
              name="chevron-right"
              className="h-3 w-3 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5"
            />
          </button>
        ))}
      </div>
    </section>
  );
}
