"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { InfoDot } from "@/components/projects/wizard/fields";
import { RegisterCard, SideNote } from "./register-card";
import {
  agentTools,
  costPeriods,
  sampleRateOptions,
  type AgentDraft,
} from "./data";

const safetyControls = [
  {
    id: "contentSafety" as const,
    label: "Content safety",
    detail: "Block harmful or sensitive content",
  },
  {
    id: "piiRedaction" as const,
    label: "Data privacy",
    detail: "Prevent PII exposure in prompts and logs",
  },
  {
    id: "projectScope" as const,
    label: "Project scope only",
    detail: "Restrict to the Customer Portal Revamp",
  },
  {
    id: "promptInjection" as const,
    label: "Prompt injection defence",
    detail: "Treat retrieved content as untrusted data",
  },
  {
    id: "humanApproval" as const,
    label: "Human approval for writes",
    detail: "Pause before irreversible actions",
  },
];

export function GuardrailsStep({
  draft,
  update,
  projectName,
}: {
  draft: AgentDraft;
  update: (patch: Partial<AgentDraft>) => void;
  projectName: string;
}) {
  const writeTools = draft.tools.filter(
    (tool) => agentTools.find((candidate) => candidate.id === tool)?.write,
  );

  function setGuardrail<K extends keyof AgentDraft["guardrails"]>(
    key: K,
    value: AgentDraft["guardrails"][K],
  ) {
    update({ guardrails: { ...draft.guardrails, [key]: value } });
  }

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <RegisterCard
          icon="shield-check"
          title="Guardrails"
          subtitle="Set safety, compliance and usage limits for every invocation."
        >
          <ul className="space-y-1">
            {safetyControls.map((control) => {
              const checked = draft.guardrails[control.id];
              return (
                <li key={control.id}>
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-lg border px-2.5 py-2 transition-colors",
                      checked
                        ? "border-line-strong bg-elevated/50"
                        : "border-transparent hover:bg-elevated/30",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => setGuardrail(control.id, event.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 accent-brand"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-medium text-ink">
                        {control.id === "projectScope"
                          ? `Project scope only (restrict to ${projectName})`
                          : control.label}
                      </span>
                      <span className="block text-[10px] text-subtle">
                        {control.detail}
                      </span>
                    </span>
                    {control.id === "projectScope" ? (
                      <Badge tone="brand" className="shrink-0 px-1.5 py-[2px] text-[9px]">
                        Enforced
                      </Badge>
                    ) : null}
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 rounded-lg border border-line bg-elevated/30 p-2.5">
            <label className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={draft.guardrails.costLimit}
                onChange={(event) => setGuardrail("costLimit", event.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-brand"
                aria-label="Enable cost limit"
              />
              <span className="flex-1">
                <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink">
                  Cost limit
                  <InfoDot text="Execution halts when the agent reaches this spend in the selected period." />
                </span>
                <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="flex h-8 items-center rounded-lg border border-line bg-surface px-2 transition-colors focus-within:border-brand/60">
                    <span className="mr-1 text-[11px] text-subtle">$</span>
                    <input
                      value={draft.guardrails.costAmount}
                      onChange={(event) =>
                        setGuardrail(
                          "costAmount",
                          event.target.value.replace(/[^0-9.]/g, "").slice(0, 8),
                        )
                      }
                      disabled={!draft.guardrails.costLimit}
                      inputMode="decimal"
                      aria-label="Cost limit amount"
                      className="w-[64px] bg-transparent text-[11.5px] text-ink outline-none disabled:opacity-50 tnum"
                    />
                  </span>
                  <select
                    value={draft.guardrails.costPeriod}
                    onChange={(event) => setGuardrail("costPeriod", event.target.value)}
                    disabled={!draft.guardrails.costLimit}
                    aria-label="Cost limit period"
                    className="h-8 rounded-lg border border-line bg-surface px-2 text-[11px] text-muted outline-none focus:border-brand/60 disabled:opacity-50"
                  >
                    {costPeriods.map((period) => (
                      <option key={period.value} value={period.value}>
                        {period.label}
                      </option>
                    ))}
                  </select>
                  <span className="ml-auto font-mono text-[9.5px] text-subtle">
                    {writeTools.length} write tool{writeTools.length === 1 ? "" : "s"}
                  </span>
                </span>
              </span>
            </label>
          </div>
        </RegisterCard>

        <RegisterCard
          icon="activity"
          title="Observability"
          subtitle="Decide what is recorded for audit, evaluation and cost attribution."
        >
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              {
                id: "traces" as const,
                label: "Trace every run",
                detail: "Step-level spans",
              },
              {
                id: "logs" as const,
                label: "Capture logs",
                detail: "Prompts and tool output",
              },
              {
                id: "alerts" as const,
                label: "Failure alerts",
                detail: "Notify the owner",
              },
            ].map((option) => {
              const checked = draft.observability[option.id];
              return (
                <label
                  key={option.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 transition-colors",
                    checked
                      ? "border-brand/35 bg-brand-soft"
                      : "border-line hover:border-line-strong",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) =>
                      update({
                        observability: {
                          ...draft.observability,
                          [option.id]: event.target.checked,
                        },
                      })
                    }
                    className="mt-0.5 h-3.5 w-3.5 accent-brand"
                  />
                  <span>
                    <span className="block text-[11px] font-medium text-ink">
                      {option.label}
                    </span>
                    <span className="block text-[9.5px] text-subtle">
                      {option.detail}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
            <span className="text-[10.5px] text-muted">Trace sampling</span>
            <select
              value={draft.observability.sampleRate}
              onChange={(event) =>
                update({
                  observability: {
                    ...draft.observability,
                    sampleRate: event.target.value,
                  },
                })
              }
              aria-label="Trace sampling rate"
              className="h-7 rounded-md border border-line bg-surface px-1.5 text-[10.5px] text-muted outline-none focus:border-brand/60"
            >
              {sampleRateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </RegisterCard>
      </div>

      <div className="space-y-3">
        <RegisterCard
          icon="shield"
          title="Policy summary"
          subtitle="What the platform enforces regardless of this agent."
          tone="warn"
        >
          <ul className="space-y-1.5">
            {[
              ["Least privilege", "Tools default to read-only unless explicitly granted."],
              ["No production writes", "Release actions require the G4 gate."],
              ["Budget ceiling", "Project ceiling is shared across all agents."],
              ["Audit retention", "Traces are immutable for 400 days."],
            ].map(([title, detail]) => (
              <li
                key={title}
                className="flex items-start gap-2 rounded-lg border border-line bg-elevated/30 px-2.5 py-2"
              >
                <Icon name="lock" className="mt-0.5 h-3 w-3 shrink-0 text-subtle" />
                <span>
                  <span className="block text-[10.5px] font-medium text-ink">
                    {title}
                  </span>
                  <span className="block text-[9.5px] leading-snug text-subtle">
                    {detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </RegisterCard>

        <SideNote icon="check-circle" title="Ready for review" tone="success">
          {draft.guardrails.contentSafety &&
          draft.guardrails.piiRedaction &&
          draft.guardrails.projectScope
            ? "All mandatory safety controls are enabled. This agent can pass the registry review."
            : "Mandatory safety controls are disabled. The review step will flag this agent as non-compliant."}
        </SideNote>

        <SideNote icon="info" title="Changes require sign-off">
          Guardrail changes on a registered agent create a new version and require
          owner approval before the next run.
        </SideNote>
      </div>
    </div>
  );
}
