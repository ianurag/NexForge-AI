import { Fragment } from "react";
import { pipeline, pipelineStats } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PanelHeader } from "@/components/ui/card";

function StageNode({
  stage,
}: {
  stage: (typeof pipeline.stages)[number];
}) {
  const done = stage.status === "done";
  const running = stage.status === "running";

  return (
    <div className="flex min-w-0 flex-1 basis-0 flex-col items-center gap-2">
      <div
        className={cn(
          "relative flex h-[54px] w-full items-center justify-center rounded-lg border transition-colors",
          done && "border-success/25 bg-success-soft",
          running && "border-brand/50 bg-brand-soft animate-pulse-ring",
          stage.status === "queued" &&
            "border-dashed border-line-strong/70 bg-elevated/20",
        )}
      >
        <Icon
          name={stage.icon}
          className={cn(
            "h-[19px] w-[19px]",
            done && "text-success",
            running && "text-brand-strong",
            stage.status === "queued" && "text-subtle/70",
          )}
          strokeWidth={1.6}
        />
        {done ? (
          <span className="absolute -right-1.5 -top-1.5 flex h-[15px] w-[15px] items-center justify-center rounded-full bg-success text-[var(--nf-bg)] ring-2 ring-surface">
            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" aria-hidden>
              <path
                d="M2.5 6.2l2.3 2.3 4.7-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        ) : null}
        {running ? (
          <span className="absolute -right-1 -top-1 flex h-[13px] w-[13px] items-center justify-center rounded-full bg-brand ring-2 ring-surface">
            <span className="h-[5px] w-[5px] animate-pulse rounded-full bg-white" />
          </span>
        ) : null}
      </div>
      <p
        className={cn(
          "line-clamp-2 min-h-[26px] text-center text-[10.5px] font-medium leading-[13px]",
          done ? "text-ink" : running ? "text-brand-strong" : "text-subtle",
        )}
      >
        {stage.label}
      </p>
      <p
        className={cn(
          "truncate text-center text-[10px] leading-none tnum",
          running ? "text-brand" : "text-subtle/80",
        )}
      >
        {stage.detail}
      </p>
    </div>
  );
}

export function SdlcSpine() {
  return (
    <section className="nf-card flex h-full flex-col">
      <PanelHeader
        icon="layers"
        title="BRD-to-Deployment Pipeline"
        subtitle="End-to-end autonomous workflow from requirements to production"
        action={
          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[11px] text-subtle sm:inline">
              Run: {pipeline.runId}
            </span>
            <Badge tone="success" dot>
              {pipeline.status}
            </Badge>
            <span className="hidden font-mono text-[11px] text-subtle md:inline">
              Elapsed: {pipeline.elapsed}
            </span>
            <button className="rounded-lg border border-line bg-elevated px-2.5 py-1 text-[11.5px] font-medium text-brand transition-colors hover:border-brand/40 hover:bg-brand-soft">
              View Run →
            </button>
          </div>
        }
      />

      <div className="overflow-x-auto px-4 pb-1 pt-2 no-scrollbar">
        <div className="flex min-w-[720px] items-start gap-1">
          {pipeline.stages.map((stage, i) => (
            <Fragment key={stage.id}>
              <StageNode stage={stage} />
              {i < pipeline.stages.length - 1 ? (
                <div className="mt-[20px] flex w-3 shrink-0 items-center justify-center">
                  <Icon
                    name="chevron-right"
                    className={cn(
                      "h-3.5 w-3.5",
                      stage.status === "done" ? "text-success/60" : "text-subtle/40",
                    )}
                  />
                </div>
              ) : null}
            </Fragment>
          ))}
        </div>
      </div>

      <div className="mt-1 grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
        {pipelineStats.map((stat) => (
          <div key={stat.id} className="flex items-center gap-2.5 bg-surface px-4 py-3">
            <Icon name={stat.icon} className="h-4 w-4 shrink-0 text-brand" strokeWidth={1.7} />
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-none text-ink tnum">{stat.value}</p>
              <p className="mt-1 truncate text-[10.5px] text-subtle">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 px-4 py-3">
        <div className="grid h-full grid-cols-1 gap-2.5 lg:grid-cols-2">
          <div className="rounded-lg border border-line bg-elevated/30 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="nf-eyebrow">Running stage</p>
              <span className="font-mono text-[10px] text-brand">Test · 66%</span>
            </div>
            <p className="mt-1 text-[12px] font-medium text-ink">
              QA agent executing 186 test cases
            </p>
            <div className="mt-2.5 space-y-1.5">
              {[
                ["Unit", 148, 148],
                ["Integration", 42, 48],
                ["Browser", 6, 30],
              ].map(([label, done, total]) => {
                const pct = Math.round((Number(done) / Number(total)) * 100);
                return (
                  <div key={String(label)} className="flex items-center gap-2">
                    <span className="w-[62px] shrink-0 text-[10.5px] text-subtle">{label}</span>
                    <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
                      <span
                        className="block h-full rounded-full bg-brand"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="w-[52px] shrink-0 text-right font-mono text-[10px] text-subtle tnum">
                      {done}/{total}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-warn/25 bg-warn-soft p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="nf-eyebrow">Next gate</p>
              <span className="font-mono text-[10px] text-warn">G3 · SLA 24h</span>
            </div>
            <p className="mt-1 text-[12px] font-medium text-ink">
              UAT &amp; quality sign-off
            </p>
            <ul className="mt-2 space-y-1">
              {[
                "2 failing acceptance tests (AC-014, AC-021)",
                "1 medium finding awaiting exception",
                "1 requirement without a mapped test",
              ].map((item) => (
                <li key={item} className="flex items-start gap-1.5 text-[10.5px] text-muted">
                  <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-warn" />
                  <span className="leading-snug">{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-subtle">QA lead + Product owner</p>
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center gap-3 border-t border-line px-5 py-3">
        <span className="whitespace-nowrap text-[11.5px] font-medium text-muted">
          Overall Progress
        </span>
        <Progress value={pipeline.overall} className="flex-1" height={5} label="Pipeline progress" />
        <span className="w-9 text-right font-mono text-[11.5px] font-medium text-ink tnum">
          {pipeline.overall}%
        </span>
      </div>
    </section>
  );
}
