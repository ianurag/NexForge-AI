"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { environments, releaseFlow } from "./data";

export function EnvironmentHealth({ onViewAll }: { onViewAll: () => void }) {
  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="activity" className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-[13px] font-semibold text-ink">Deployment Health</h2>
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

      <ul className="flex-1 space-y-1.5 px-3 pb-3">
        {environments.map((env) => (
          <li
            key={env.id}
            className="flex items-center gap-2.5 rounded-lg border border-line bg-elevated/30 px-3 py-2.5"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-ink">{env.name}</p>
              <p className="font-mono text-[9.5px] text-subtle">{env.version}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <Badge tone="success" dot className="px-1.5 py-[2px] text-[9.5px]">
                Healthy
              </Badge>
              <span className="font-mono text-[9.5px] text-subtle tnum">
                Uptime {env.uptime}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-2 gap-2 border-t border-line px-3 py-2.5">
        <div className="rounded-lg border border-line bg-elevated/30 px-2.5 py-1.5">
          <p className="text-[9px] text-subtle">Change failure rate</p>
          <p className="mt-0.5 text-[12px] font-semibold text-ink tnum">7.1%</p>
        </div>
        <div className="rounded-lg border border-line bg-elevated/30 px-2.5 py-1.5">
          <p className="text-[9px] text-subtle">Mean time to recover</p>
          <p className="mt-0.5 text-[12px] font-semibold text-ink tnum">8m 12s</p>
        </div>
      </div>
    </section>
  );
}

export function ReleaseControlPlane({ onViewPipeline }: { onViewPipeline: () => void }) {
  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 pb-2 pt-3.5">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="layers" className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-[13px] font-semibold text-ink">Release Control Plane</h2>
              <Badge tone="brand" className="px-1.5 py-[1px] text-[9px]">
                Increment 2
              </Badge>
            </div>
            <p className="mt-0.5 text-[10.5px] text-muted">
              Every promotion is traceable, approval-driven and policy compliant.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onViewPipeline}
          className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-brand transition-colors hover:text-brand-strong"
        >
          View Pipeline
          <Icon name="arrow-right" className="h-3 w-3" />
        </button>
      </div>

      <div className="flex-1 px-4 pb-3 pt-2">
        <ol className="flex items-start gap-0 overflow-x-auto pb-1">
          {releaseFlow.map((stage, index) => {
            const last = index === releaseFlow.length - 1;
            const complete = stage.state === "complete" || stage.state === "approved";
            const active = stage.state === "active";

            return (
              <li key={stage.id} className="flex min-w-0 flex-1 items-start">
                <div className="flex w-full min-w-[64px] flex-col items-center gap-1.5 px-0.5 text-center">
                  <span
                    className={cn(
                      "relative flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors",
                      complete
                        ? "border-success/60 bg-success-soft text-success"
                        : active
                          ? "border-brand bg-brand-soft text-brand shadow-[0_0_0_4px_var(--nf-brand-soft)]"
                          : "border-line-strong bg-elevated text-subtle",
                    )}
                  >
                    <Icon
                      name={stage.icon}
                      className="h-[17px] w-[17px]"
                      strokeWidth={complete ? 2 : 1.8}
                    />
                    {complete ? (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-success/50 bg-surface text-success">
                        <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    ) : null}
                  </span>

                  <span
                    className={cn(
                      "mt-0.5 block truncate text-[11px] font-semibold",
                      complete || active ? "text-ink" : "text-subtle",
                    )}
                  >
                    {stage.label}
                  </span>
                  <span
                    className={cn(
                      "flex items-center gap-1 text-[9px]",
                      complete ? "text-success" : active ? "text-brand" : "text-subtle",
                    )}
                  >
                    {complete ? (
                      <Icon name="check-circle" className="h-2.5 w-2.5" />
                    ) : active ? (
                      <Icon name="loader" className="h-2.5 w-2.5 animate-spin" />
                    ) : (
                      <Icon name="clock" className="h-2.5 w-2.5" />
                    )}
                    {stage.detail}
                  </span>
                </div>

                {!last ? (
                  <span
                    aria-hidden
                    className={cn(
                      "mt-[20px] h-0.5 min-w-[8px] flex-1 rounded-full",
                      complete ? "bg-success/60" : active ? "bg-brand/50" : "bg-line",
                    )}
                  />
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
