"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { PanelHeader } from "@/components/ui/card";
import type { Execution } from "./data";

const statusMeta: Record<
  Execution["status"],
  { label: string; icon: string; className: string; dot: string }
> = {
  running: {
    label: "Running",
    icon: "loader",
    className: "text-brand",
    dot: "bg-brand",
  },
  completed: {
    label: "Completed",
    icon: "check-circle",
    className: "text-success",
    dot: "bg-success",
  },
  failed: {
    label: "Failed",
    icon: "alert-triangle",
    className: "text-danger",
    dot: "bg-danger",
  },
};

export function RecentExecutions({
  executions,
  onViewAll,
  onOpen,
}: {
  executions: Execution[];
  onViewAll: () => void;
  onOpen: (execution: Execution) => void;
}) {
  return (
    <section className="nf-card flex h-full flex-col">
      <PanelHeader
        icon="play"
        title="Recent Executions"
        subtitle="Across all workflows"
        action={
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-brand transition-colors hover:text-brand-strong"
          >
            View all
            <Icon name="chevron-right" className="h-3 w-3" />
          </button>
        }
      />

      <div className="mt-1 flex-1 divide-y divide-line border-t border-line">
        {executions.slice(0, 6).map((execution) => {
          const meta = statusMeta[execution.status];
          return (
            <button
              key={execution.id}
              type="button"
              onClick={() => onOpen(execution)}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-elevated/35"
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-elevated",
                  meta.className,
                )}
              >
                <Icon
                  name={meta.icon}
                  className={cn(
                    "h-3.5 w-3.5",
                    execution.status === "running" && "animate-spin",
                  )}
                />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] font-medium text-ink">
                  {execution.workflow}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[9.5px] text-subtle">
                  {execution.id}
                  <span aria-hidden className="text-line-strong">
                    ·
                  </span>
                  {execution.started}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="font-mono text-[10.5px] text-muted tnum">
                  {execution.duration}
                </p>
                <p className="font-mono text-[9.5px] text-subtle tnum">
                  {execution.cost}
                </p>
              </div>

              <span
                aria-label={meta.label}
                className={cn("h-1.5 w-1.5 shrink-0 rounded-full", meta.dot)}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function ExecutionsTable({
  executions,
  onOpen,
  onRerun,
}: {
  executions: Execution[];
  onOpen: (execution: Execution) => void;
  onRerun: (execution: Execution) => void;
}) {
  if (executions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 border-t border-line px-5 py-12 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-elevated text-subtle">
          <Icon name="search" className="h-4 w-4" />
        </span>
        <p className="text-[12.5px] font-medium text-ink">No executions found</p>
        <p className="max-w-[280px] text-[11px] text-muted">
          Executions appear here as soon as a workflow starts running.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          <tr className="border-y border-line text-[10.5px] font-medium text-subtle">
            <th className="px-5 py-2">Run</th>
            <th className="px-3 py-2">Workflow</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Started</th>
            <th className="px-3 py-2">Duration</th>
            <th className="px-3 py-2">Cost</th>
            <th className="px-5 py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {executions.map((execution) => {
            const meta = statusMeta[execution.status];
            return (
              <tr key={execution.id} className="group transition-colors hover:bg-elevated/25">
                <td className="whitespace-nowrap px-5 py-2.5 font-mono text-[10.5px] text-brand">
                  {execution.id}
                </td>
                <td className="max-w-[260px] px-3 py-2.5">
                  <p className="truncate text-[12px] font-medium text-ink">
                    {execution.workflow}
                  </p>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-medium",
                      meta.className,
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
                    {meta.label}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[11.5px] text-muted">
                  {execution.started}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-muted tnum">
                  {execution.duration}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-muted tnum">
                  {execution.cost}
                </td>
                <td className="whitespace-nowrap px-5 py-2.5">
                  <div className="flex items-center justify-end gap-0.5">
                    <button
                      type="button"
                      onClick={() => onRerun(execution)}
                      aria-label={`Re-run ${execution.id}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-overlay hover:text-ink"
                    >
                      <Icon name="refresh" className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpen(execution)}
                      aria-label={`View ${execution.id}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-overlay hover:text-ink"
                    >
                      <Icon name="chevron-right" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export { statusMeta as executionStatusMeta };
