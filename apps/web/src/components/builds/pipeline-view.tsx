"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { statusMeta, type Build } from "./data";

export function PipelineView({
  build,
  onViewDetails,
  onLogs,
}: {
  build: Build;
  onViewDetails: () => void;
  onLogs: () => void;
}) {
  const meta = statusMeta[build.status];
  const running = build.status === "running";
  const activeStage = build.stages.find((stage) => stage.state === "running");
  const queuedStages = build.stages.filter((stage) => stage.state === "queued");

  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex min-w-0 items-start gap-2">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="workflow" className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[13px] font-semibold leading-snug tracking-[-0.01em] text-ink">
              Build Pipeline:{" "}
              <span className="font-medium text-muted">{build.pipeline}</span>
            </h2>
          </div>
          <Badge tone={meta.tone} dot className="mt-0.5 shrink-0">
            {meta.label}
          </Badge>
        </div>
        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-brand transition-colors hover:text-brand-strong"
        >
          View Details
          <Icon name="arrow-right" className="h-3 w-3" />
        </button>
      </div>

      <div className="flex-1 px-4 py-3">
        <ol className="grid grid-cols-3 gap-x-2 gap-y-3 sm:flex sm:items-start sm:gap-0 sm:overflow-x-auto sm:pb-1">
          {build.stages.map((stage, index) => {
            const last = index === build.stages.length - 1;
            const done = stage.state === "done";
            const active = stage.state === "running";

            return (
              <li
                key={stage.id}
                className="flex min-w-0 items-start sm:flex-1"
              >
                <div className="flex w-full min-w-0 flex-col items-center gap-1.5 px-1 text-center sm:w-[84px] sm:min-w-[84px] sm:shrink-0 sm:px-0">
                  <span
                    className={cn(
                      "relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors",
                      done
                        ? "border-success bg-success-soft text-success"
                        : active
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line-strong bg-elevated text-subtle",
                    )}
                  >
                    {active ? (
                      <span
                        aria-hidden
                        className="absolute inset-0 animate-pulse-ring rounded-full"
                      />
                    ) : null}
                    <Icon
                      name={
                        done
                          ? "check"
                          : active
                            ? stage.icon
                            : stage.icon
                      }
                      className={cn("h-4 w-4", !done && !active && "opacity-60")}
                      strokeWidth={done ? 2.4 : 1.8}
                    />
                  </span>

                  <span
                    className={cn(
                      "block max-w-full truncate text-[9.5px] font-medium leading-tight sm:text-[10px]",
                      done || active ? "text-ink" : "text-subtle",
                    )}
                  >
                    {stage.label}
                  </span>
                  <span
                    className={cn(
                      "block font-mono text-[9px] tnum",
                      done
                        ? "text-success"
                        : active
                          ? "text-brand"
                          : "text-subtle",
                    )}
                  >
                    {active ? (
                      <>
                        <span className="sm:hidden">Run · {stage.duration}</span>
                        <span className="hidden sm:inline">Running · {stage.duration}</span>
                      </>
                    ) : (
                      stage.duration
                    )}
                  </span>
                </div>

                {!last ? (
                  <span
                    aria-hidden
                    className={cn(
                      "mt-[18px] hidden h-0.5 flex-1 rounded-full sm:block",
                      done ? "bg-success" : active ? "bg-brand/50" : "bg-line",
                    )}
                  />
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-4 py-2.5">
        <Meta icon="code" label="Branch" value={build.branch} mono />
        <Meta
          icon="git-branch"
          label="Commit"
          value={build.commit}
          mono
          copyable
        />
        <Meta
          icon="user"
          label="Triggered By"
          value={build.trigger.name}
          initials={build.trigger.initials}
        />
        <Meta icon="clock" label="Started At" value={build.started} />
        <div className="ml-auto flex items-center gap-1.5">
          <Button size="sm" onClick={onLogs}>
            <Icon name="terminal" className="h-3.5 w-3.5" />
            View Logs
          </Button>
        </div>
      </div>

      {running ? (
        <div className="flex items-center gap-2 rounded-b-xl2 border-t border-line bg-brand-soft px-4 py-2">
          <Icon name="loader" className="h-3 w-3 animate-spin text-brand" />
          <p className="truncate text-[10.5px] text-brand">
            {activeStage ? `${activeStage.label} in progress` : "Build in progress"} ·{" "}
            {queuedStages.length > 0
              ? `${queuedStages.length} stage${queuedStages.length === 1 ? "" : "s"} queued`
              : "wrapping up"}
          </p>
          <span className="ml-auto shrink-0 font-mono text-[9.5px] text-subtle">
            ~2m 40s remaining
          </span>
        </div>
      ) : null}
    </section>
  );
}

function Meta({
  icon,
  label,
  value,
  mono,
  copyable,
  initials,
}: {
  icon: string;
  label: string;
  value: string;
  mono?: boolean;
  copyable?: boolean;
  initials?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      {initials ? (
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-[8px] font-semibold text-muted">
          {initials}
        </span>
      ) : (
        <Icon name={icon} className="h-3.5 w-3.5 shrink-0 text-subtle" />
      )}
      <div className="min-w-0">
        <p className="text-[9px] uppercase tracking-[0.08em] text-subtle">{label}</p>
        <p
          className={cn(
            "truncate text-[10.5px] text-ink",
            mono && "font-mono text-[10px]",
          )}
        >
          {value}
        </p>
      </div>
      {copyable ? (
        <Icon name="copy" className="h-3 w-3 shrink-0 text-subtle/70" />
      ) : null}
    </div>
  );
}
