"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/projects/wizard/fields";
import { buildOptions, buildTypes, pipelines, type BuildType } from "./data";

export type BuildRequest = {
  pipelineId: string;
  branch: string;
  type: BuildType;
  options: string[];
};

export function RunBuildPanel({
  request,
  onChange,
  onSubmit,
  submitting,
}: {
  request: BuildRequest;
  onChange: (patch: Partial<BuildRequest>) => void;
  onSubmit: () => void;
  submitting: boolean;
}) {
  const pipeline = pipelines.find((item) => item.id === request.pipelineId) ?? pipelines[0];

  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-start gap-3 px-4 pb-3 pt-3.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
          <Icon name="rocket" className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <h2 className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
            Run a Build
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">
            Execute a build for a project, branch or workflow.
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 border-t border-line px-4 pb-3.5 pt-3">
        <label className="block">
          <span className="mb-1 flex items-center gap-1 text-[11px] font-medium text-muted">
            Pipeline <span className="text-danger">*</span>
          </span>
          <Select
            value={request.pipelineId}
            onChange={(value) => {
              const next = pipelines.find((item) => item.id === value);
              onChange({
                pipelineId: value,
                branch: next?.branches[0] ?? request.branch,
              });
            }}
            options={pipelines.map((item) => ({
              value: item.id,
              label: item.name,
              icon: item.icon,
              hint: `${item.runs} runs · ${item.successRate}% success`,
            }))}
            ariaLabel="Pipeline"
            icon="workflow"
          />
        </label>

        <label className="block">
          <span className="mb-1 flex items-center gap-1 text-[11px] font-medium text-muted">
            Source / Branch <span className="text-danger">*</span>
          </span>
          <Select
            value={request.branch}
            onChange={(value) => onChange({ branch: value })}
            options={pipeline.branches.map((branch) => ({
              value: branch,
              label: branch,
              icon: "git-branch",
            }))}
            ariaLabel="Source branch"
            icon="git-branch"
          />
        </label>

        <div>
          <p className="mb-1 text-[11px] font-medium text-muted">Build Type</p>
          <div className="grid grid-cols-3 gap-1.5">
            {buildTypes.map((type) => {
              const active = request.type === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => onChange({ type: type.id })}
                  aria-pressed={active}
                  title={type.hint}
                  className={cn(
                    "inline-flex h-7 items-center justify-center gap-1 rounded-md border text-[10.5px] font-medium transition-colors",
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-elevated/50 text-muted hover:border-line-strong hover:text-ink",
                  )}
                >
                  <Icon name={type.icon} className="h-3 w-3" />
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>

        <details className="group rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[11px] font-medium text-muted [&::-webkit-details-marker]:hidden">
            <Icon
              name="settings"
              className="h-3 w-3 text-subtle"
            />
            Build Options
            <Icon
              name="chevron-down"
              className="ml-auto h-3 w-3 text-subtle transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="mt-2 space-y-1 border-t border-line pt-2">
            {buildOptions.map((option) => {
              const checked = request.options.includes(option.id);
              return (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-start gap-2 rounded-md px-0.5 py-1 transition-colors hover:bg-overlay/50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) =>
                      onChange({
                        options: event.target.checked
                          ? [...request.options, option.id]
                          : request.options.filter((id) => id !== option.id),
                      })
                    }
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded accent-brand"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10.5px] font-medium text-ink">
                      {option.label}
                    </span>
                    <span className="block truncate text-[9.5px] text-subtle">
                      {option.detail}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </details>

        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="mt-auto inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-brand text-[12.5px] font-semibold text-white shadow-[0_1px_0_rgba(255,255,255,0.18)_inset,0_8px_20px_-12px_var(--nf-brand)] transition-colors hover:bg-brand-strong disabled:pointer-events-none disabled:opacity-70"
        >
          <Icon
            name={submitting ? "loader" : "play"}
            className={cn("h-3.5 w-3.5", submitting && "animate-spin")}
          />
          {submitting ? "Queueing…" : "Run Build"}
        </button>
      </div>
    </section>
  );
}
