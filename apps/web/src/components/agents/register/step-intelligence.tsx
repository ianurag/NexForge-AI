"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import {
  Field,
  Select,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/projects/wizard/fields";
import { RegisterCard, SideNote } from "./register-card";
import {
  executionModes,
  maxTokenOptions,
  modelsByProvider,
  personas,
  providers,
  responseStyles,
  runtimes,
  type AgentDraft,
} from "./data";

export function IntelligenceStep({
  draft,
  update,
  errors,
}: {
  draft: AgentDraft;
  update: (patch: Partial<AgentDraft>) => void;
  errors: Record<string, string>;
}) {
  const [advanced, setAdvanced] = useState(false);
  const models = modelsByProvider[draft.provider] ?? [];
  const selectedModel = models.find((model) => model.value === draft.model);

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <RegisterCard
          icon="brain"
          title="Model settings"
          subtitle="Choose the model and fine-tune runtime, response and cost controls."
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Provider" required>
              <Select
                value={draft.provider}
                onChange={(value) => {
                  const nextModels = modelsByProvider[value] ?? [];
                  update({ provider: value, model: nextModels[0]?.value ?? "" });
                }}
                options={providers}
                ariaLabel="Model provider"
                icon="sparkles"
              />
            </Field>

            <Field label="Model" required>
              <Select
                value={draft.model}
                onChange={(value) => update({ model: value })}
                options={models}
                ariaLabel="Model"
                icon="bot"
                hideBadge
              />
            </Field>

            <Field label="Runtime" required>
              <Select
                value={draft.runtime}
                onChange={(value) => update({ runtime: value })}
                options={runtimes}
                ariaLabel="Runtime"
                icon="server"
              />
            </Field>

            <Field label="Execution mode" required>
              <Select
                value={draft.executionMode}
                onChange={(value) => update({ executionMode: value })}
                options={executionModes}
                ariaLabel="Execution mode"
                icon="workflow"
              />
            </Field>

            <Field
              label="Max tokens"
              info="Upper bound for a single response. Higher values cost more per call."
            >
              <Select
                value={draft.maxTokens}
                onChange={(value) => update({ maxTokens: value })}
                options={maxTokenOptions}
                ariaLabel="Maximum tokens"
                icon="gauge"
              />
            </Field>

            <Field label="Temperature" info="0 is deterministic; 1 is exploratory.">
              <div className="flex h-9 min-w-0 items-center gap-2.5">
                <TextInput
                  value={draft.temperature.toFixed(1)}
                  onChange={(event) => {
                    const parsed = Number(event.target.value.replace(",", "."));
                    if (Number.isNaN(parsed)) return;
                    update({ temperature: Math.min(1, Math.max(0, parsed)) });
                  }}
                  inputMode="decimal"
                  className="w-[56px] shrink-0 text-center"
                  aria-label="Temperature value"
                />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={draft.temperature}
                  onChange={(event) =>
                    update({ temperature: Number(event.target.value) })
                  }
                  aria-label="Temperature"
                  className="h-1 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-line-strong accent-brand"
                />
              </div>
            </Field>
          </div>

          <button
            type="button"
            onClick={() => setAdvanced((value) => !value)}
            aria-expanded={advanced}
            className="mt-3 flex w-full items-center justify-between gap-2 rounded-lg border border-line bg-elevated/40 px-3 py-2 text-left transition-colors hover:border-line-strong hover:bg-elevated"
          >
            <span className="flex items-center gap-2 text-[11px] font-medium text-muted">
              <Icon
                name="chevron-down"
                className={cn(
                  "h-3.5 w-3.5 text-subtle transition-transform",
                  advanced && "rotate-180",
                )}
              />
              Advanced model parameters
              <span className="text-subtle">(Top-p, Frequency penalty, Presence penalty)</span>
            </span>
            <span className="font-mono text-[9.5px] text-subtle">
              {advanced ? "hide" : "show"}
            </span>
          </button>

          {advanced ? (
            <div className="mt-2 grid gap-3 rounded-lg border border-line bg-elevated/20 p-3 sm:grid-cols-3">
              <Field label="Top-p">
                <TextInput
                  value={String(draft.topP)}
                  onChange={(event) => {
                    const parsed = Number(event.target.value.replace(",", "."));
                    if (Number.isNaN(parsed)) return;
                    update({ topP: Math.min(1, Math.max(0, parsed)) });
                  }}
                  inputMode="decimal"
                  aria-label="Top-p"
                />
              </Field>
              <Field label="Frequency penalty">
                <TextInput
                  value={String(draft.frequencyPenalty)}
                  onChange={(event) => {
                    const parsed = Number(event.target.value.replace(",", "."));
                    if (Number.isNaN(parsed)) return;
                    update({ frequencyPenalty: Math.min(2, Math.max(0, parsed)) });
                  }}
                  inputMode="decimal"
                  aria-label="Frequency penalty"
                />
              </Field>
              <Field label="Presence penalty">
                <TextInput
                  value={String(draft.presencePenalty)}
                  onChange={(event) => {
                    const parsed = Number(event.target.value.replace(",", "."));
                    if (Number.isNaN(parsed)) return;
                    update({ presencePenalty: Math.min(2, Math.max(0, parsed)) });
                  }}
                  inputMode="decimal"
                  aria-label="Presence penalty"
                />
              </Field>
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-elevated/30 px-3 py-2">
            <Badge tone="brand" dot>
              {providers.find((provider) => provider.value === draft.provider)?.label}
            </Badge>
            <span className="text-[10.5px] text-muted">
              {selectedModel?.hint ?? "Custom model endpoint"}
            </span>
            <span className="ml-auto font-mono text-[9.5px] text-subtle">
              {selectedModel?.label ?? draft.model}
            </span>
          </div>
        </RegisterCard>

        <RegisterCard
          icon="edit"
          title="Prompt & behavior"
          subtitle="Define how the agent behaves, its role and response style."
        >
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(240px,0.72fr)]">
            <Field label="System prompt" htmlFor="agent-system-prompt" required>
              <TextArea
                id="agent-system-prompt"
                value={draft.systemPrompt}
                onChange={(event) => update({ systemPrompt: event.target.value })}
                rows={9}
                invalid={Boolean(errors.systemPrompt)}
                placeholder="Describe the agent's role, operating rules and what it must never do."
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                {errors.systemPrompt ? (
                  <p className="text-[10.5px] text-danger">{errors.systemPrompt}</p>
                ) : (
                  <span className="text-[10.5px] text-subtle">
                    Prepended to every invocation.
                  </span>
                )}
                <span className="font-mono text-[10px] text-subtle tnum">
                  {draft.systemPrompt.length}
                </span>
              </div>
            </Field>

            <div className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <Field label="Agent persona">
                  <Select
                    value={draft.persona}
                    onChange={(value) => update({ persona: value })}
                    options={personas}
                    ariaLabel="Agent persona"
                  />
                </Field>
                <Field label="Response style">
                  <Select
                    value={draft.responseStyle}
                    onChange={(value) => update({ responseStyle: value })}
                    options={responseStyles}
                    ariaLabel="Response style"
                  />
                </Field>
              </div>

              <div className="space-y-2 rounded-lg border border-line bg-elevated/30 p-2.5">
                <Toggle
                  compact={false}
                  checked={draft.structuredOutput}
                  onChange={(checked) => update({ structuredOutput: checked })}
                  label="Structured output (JSON)"
                />
                <div className="h-px bg-line" />
                <Toggle
                  compact={false}
                  checked={draft.citations}
                  onChange={(checked) => update({ citations: checked })}
                  label="Include citations / sources"
                />
              </div>
            </div>
          </div>
        </RegisterCard>
      </div>

      <div className="space-y-3">
        <RegisterCard
          icon="sparkles"
          title="Preview behaviour"
          subtitle="What the agent receives on each invocation."
          tone="accent"
        >
          <div className="space-y-2 rounded-lg border border-line bg-elevated/40 p-2.5">
            <p className="text-[9.5px] uppercase tracking-[0.1em] text-subtle">
              System
            </p>
            <p className="line-clamp-[8] text-[10.5px] leading-relaxed text-muted">
              {draft.systemPrompt || "No system prompt yet."}
            </p>
            <div className="flex flex-wrap gap-1 border-t border-line pt-2">
              {[
                `persona: ${draft.persona}`,
                `style: ${draft.responseStyle}`,
                draft.structuredOutput ? "json: on" : "json: off",
                draft.citations ? "citations: on" : "citations: off",
              ].map((chip) => (
                <span
                  key={chip}
                  className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[9px] text-subtle"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            {[
              ["Temperature", draft.temperature.toFixed(1)],
              ["Max tokens", draft.maxTokens],
              ["Execution mode", executionModes.find((mode) => mode.value === draft.executionMode)?.label ?? "—"],
              ["Runtime", runtimes.find((runtime) => runtime.value === draft.runtime)?.label ?? "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-subtle">{label}</span>
                <span className="font-mono text-[10px] text-muted">{value}</span>
              </div>
            ))}
          </div>
        </RegisterCard>

        <SideNote icon="info" title="Cost control">
          Estimated <span className="text-ink">$0.34</span> per 1,000 planner
          invocations at the selected model and token ceiling. The agent stops when
          the daily guardrail is reached.
        </SideNote>

        <SideNote icon="shield-check" title="Tiered model fallback" tone="success">
          If the primary model is unavailable, the platform retries on{" "}
          {draft.provider === "anthropic" ? "Claude Haiku 4.5" : "GPT-5.1 mini"} at
          the same temperature before failing the task.
        </SideNote>
      </div>
    </div>
  );
}
