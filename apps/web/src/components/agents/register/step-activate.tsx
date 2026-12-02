"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RegisterCard, SideNote } from "./register-card";
import {
  agentCategories,
  agentTemplates,
  agentTypes,
  executionModes,
  knowledgeSources,
  modelsByProvider,
  providers,
  responseStyles,
  runtimes,
  type AgentDraft,
} from "./data";

type Check = {
  id: string;
  label: string;
  detail: string;
  ok: boolean;
  required: boolean;
  step: number;
};

export function ActivateStep({
  draft,
  projectName,
  checks,
  onEditStep,
  onToast,
}: {
  draft: AgentDraft;
  projectName: string;
  checks: Check[];
  onEditStep: (step: number) => void;
  onToast: (message: string, detail?: string) => void;
}) {
  const [prompt, setPrompt] = useState(
    "Summarise the three riskiest open requirements for this project and suggest the next action for each.",
  );
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [response, setResponse] = useState<string | null>(null);

  const blocked = checks.some((check) => check.required && !check.ok);
  const template = agentTemplates.find((item) => item.id === draft.templateId);
  const modelLabel =
    modelsByProvider[draft.provider]?.find((model) => model.value === draft.model)
      ?.label ?? draft.model;

  function runTest() {
    if (!prompt.trim() || status === "running") return;
    setStatus("running");
    setResponse(null);
    window.setTimeout(() => {
      setStatus("done");
      setResponse(
        [
          "1. REQ-017 · Page load under 1.5s on 4G — acceptance test not yet attached. Action: request a performance test from the Quality agent before the G1 freeze.",
          "2. REQ-031 · Cart persists across devices — conflicts with the 20-minute inventory reservation. Action: raise CL-018 and resolve the retention window with the business owner.",
          "3. REQ-048 · Cookie retention capped at 12 months — no source anchor in the BRD. Action: confirm with legal and add the anchor before approval.",
        ].join("\n\n"),
      );
      onToast("Test invocation complete", "Claude-compatible dry run · $0.004 estimated");
    }, 1400);
  }

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <RegisterCard
          icon="check-circle"
          title="Validate & activate"
          subtitle="Confirm the configuration is complete before the agent joins the registry."
          action={
            <Badge tone={blocked ? "warn" : "success"} dot>
              {blocked ? "Action needed" : "Ready"}
            </Badge>
          }
        >
          <ul className="divide-y divide-line rounded-lg border border-line">
            {checks.map((check) => (
              <li
                key={check.id}
                className="flex items-start gap-2.5 px-3 py-2 first:rounded-t-lg last:rounded-b-lg"
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                    check.ok
                      ? "border-success/40 bg-success-soft text-success"
                      : check.required
                        ? "border-danger/40 bg-danger-soft text-danger"
                        : "border-line bg-elevated text-subtle",
                  )}
                >
                  <Icon
                    name={check.ok ? "check" : check.required ? "x" : "clock"}
                    className="h-2.5 w-2.5"
                    strokeWidth={2.6}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-medium text-ink">{check.label}</p>
                  <p className="text-[10px] leading-snug text-subtle">{check.detail}</p>
                </div>
                {!check.ok ? (
                  <button
                    type="button"
                    onClick={() => onEditStep(check.step)}
                    className="shrink-0 text-[10px] font-medium text-brand hover:text-brand-strong"
                  >
                    Fix
                  </button>
                ) : (
                  <span className="shrink-0 font-mono text-[9px] text-success">pass</span>
                )}
              </li>
            ))}
          </ul>
        </RegisterCard>

        <RegisterCard
          icon="play"
          title="Test invocation"
          subtitle="Send a sample task through the agent before registering it."
          tone="accent"
          action={
            <Button
              size="sm"
              onClick={runTest}
              disabled={status === "running" || !prompt.trim()}
            >
              <Icon
                name={status === "running" ? "loader" : "play"}
                className={cn("h-3.5 w-3.5", status === "running" && "animate-spin")}
              />
              {status === "running" ? "Running…" : "Run test"}
            </Button>
          }
        >
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            rows={2}
            aria-label="Test prompt"
            className="w-full resize-none rounded-lg border border-line bg-elevated/50 px-3 py-2 text-[11.5px] leading-relaxed text-ink outline-none transition-colors focus:border-brand/60"
          />

          {response ? (
            <div className="mt-2 rounded-lg border border-line bg-elevated/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                  <Icon name="bot" className="h-3 w-3" />
                  Response
                </p>
                <span className="font-mono text-[9px] text-subtle">
                  {modelLabel} · 1.2s · $0.004
                </span>
              </div>
              <div className="mt-1.5 space-y-1.5">
                {response.split("\n\n").map((line) => (
                  <p key={line} className="text-[10.5px] leading-relaxed text-muted">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-1.5 text-[10px] text-subtle">
              {status === "running"
                ? "Invoking the model with the configured system prompt and enabled tools…"
                : "The dry run does not write to project systems and is excluded from cost reporting."}
            </p>
          )}
        </RegisterCard>
      </div>

      <div className="space-y-3">
        <RegisterCard icon="list-checks" title="Configuration" subtitle="Review before activation.">
          <dl className="divide-y divide-line text-[10.5px]">
            {[
              ["Name", draft.name || "Untitled agent"],
              ["Type", agentTypes.find((type) => type.value === draft.type)?.label ?? "—"],
              ["Category", draft.category],
              ["Template", template?.name ?? "Custom"],
              ["Model", `${providers.find((p) => p.value === draft.provider)?.label} · ${modelLabel}`],
              ["Execution", executionModes.find((mode) => mode.value === draft.executionMode)?.label ?? "—"],
              ["Runtime", runtimes.find((runtime) => runtime.value === draft.runtime)?.label ?? "—"],
              [
                "Persona",
                `${draft.persona} · ${responseStyles.find((style) => style.value === draft.responseStyle)?.label ?? draft.responseStyle}`,
              ],
              ["Tools", `${draft.tools.length} enabled`],
              [
                "Knowledge",
                `${draft.knowledge.length} of ${knowledgeSources.length} sources`,
              ],
              ["Memory", `${draft.memory} · ${draft.memoryRetention}`],
              [
                "Cost limit",
                draft.guardrails.costLimit
                  ? `$${draft.guardrails.costAmount} ${draft.guardrails.costPeriod}`
                  : "Disabled",
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-3 py-1.5">
                <dt className="shrink-0 text-subtle">{label}</dt>
                <dd className="min-w-0 truncate text-right font-medium text-ink">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-2 flex flex-wrap gap-1">
            {draft.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-line bg-elevated px-1.5 py-0.5 text-[9.5px] text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </RegisterCard>

        <RegisterCard icon="layers" title="Project binding" subtitle="Where this agent will run.">
          <div className="flex items-center gap-2.5 rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
              <Icon name="folder" className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-medium text-ink">
                {projectName}
              </p>
              <p className="text-[9.5px] text-subtle">
                {agentCategories.find((cat) => cat.value === draft.category)?.label} ·
                Project scope only
              </p>
            </div>
            <Badge tone="success" dot>
              Bound
            </Badge>
          </div>
          <p className="mt-1.5 text-[9.5px] leading-relaxed text-subtle">
            Agents can be attached to additional projects after registration without
            changing the execution policy.
          </p>
        </RegisterCard>

        {blocked ? (
          <SideNote icon="alert-triangle" title="Resolve required checks" tone="warn">
            The agent cannot be registered until every required check passes. Use{" "}
            <span className="text-ink">Fix</span> to jump to the field.
          </SideNote>
        ) : (
          <SideNote icon="check-circle" title="All checks passed" tone="success">
            Registering creates <span className="text-ink">v1.0.0</span> of this
            agent and adds it to the execution policy for {projectName}.
          </SideNote>
        )}

        <p className="text-center text-[9.5px] text-subtle">
          Need a different starting point?{" "}
          <Link href="/agents" className="font-medium text-brand hover:text-brand-strong">
            Browse the registry
          </Link>
        </p>
      </div>
    </div>
  );
}

export function buildChecks(draft: AgentDraft): Check[] {
  return [
    {
      id: "name",
      label: "Agent name and purpose",
      detail: "A unique name and a purpose statement are required.",
      ok: draft.name.trim().length >= 3 && draft.description.trim().length >= 10,
      required: true,
      step: 0,
    },
    {
      id: "template",
      label: "Template applied",
      detail: "The template seeds the prompt, tools and knowledge.",
      ok: Boolean(draft.templateId),
      required: false,
      step: 0,
    },
    {
      id: "model",
      label: "Model and runtime selected",
      detail: "Provider, model and runtime resolve to an available execution path.",
      ok: Boolean(draft.provider && draft.model && draft.runtime),
      required: true,
      step: 1,
    },
    {
      id: "prompt",
      label: "System prompt present",
      detail: "The prompt defines role, rules and refusal behaviour.",
      ok: draft.systemPrompt.trim().length >= 40,
      required: true,
      step: 1,
    },
    {
      id: "tools",
      label: "Tool scope declared",
      detail: "At least one tool or knowledge source must be attached.",
      ok: draft.tools.length + draft.knowledge.length > 0,
      required: true,
      step: 2,
    },
    {
      id: "safety",
      label: "Mandatory guardrails",
      detail: "Content safety, PII redaction and project scope must stay on.",
      ok:
        draft.guardrails.contentSafety &&
        draft.guardrails.piiRedaction &&
        draft.guardrails.projectScope,
      required: true,
      step: 3,
    },
    {
      id: "budget",
      label: "Cost ceiling configured",
      detail: "A per-period spend ceiling prevents runaway execution.",
      ok: draft.guardrails.costLimit && Number(draft.guardrails.costAmount) > 0,
      required: false,
      step: 3,
    },
    {
      id: "observability",
      label: "Observability enabled",
      detail: "Traces should be recorded for audit and cost attribution.",
      ok: draft.observability.traces,
      required: false,
      step: 3,
    },
  ];
}
