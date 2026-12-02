"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/workflows/dialog";
import {
  ToastViewport,
  type ToastMessage,
  type ToastTone,
} from "@/components/workflows/toast";
import { AgentStepper } from "./stepper";
import { BasicInfoStep } from "./step-basic";
import { IntelligenceStep } from "./step-intelligence";
import { CapabilitiesStep } from "./step-capabilities";
import { GuardrailsStep } from "./step-guardrails";
import { ActivateStep, buildChecks } from "./step-activate";
import {
  agentSteps,
  agentTemplates,
  agentTools,
  knowledgeSources,
  templateDraft,
  initialDraft,
  type AgentDraft,
  type AgentTemplate,
} from "./data";

function seedDraft(templateId?: string): AgentDraft {
  const template =
    agentTemplates.find((item) => item.id === templateId) ??
    agentTemplates.find((item) => item.id === "frontend-development") ??
    agentTemplates[0];

  const seeded = templateDraft(template, initialDraft);

  // Reaching the wizard from a template card pre-fills the identity so the
  // user only has to confirm it, while a blank start keeps the fields empty.
  return template.custom
    ? { ...seeded, name: "", description: "" }
    : seeded;
}

export function RegisterAgentView({
  projectName,
  initialTemplateId,
}: {
  projectName: string;
  initialTemplateId?: string;
}) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<AgentDraft>(() =>
    seedDraft(initialTemplateId),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastId = useRef(0);
  const savedTimer = useRef<number | null>(null);
  const registerTimer = useRef<number | null>(null);

  const checks = buildChecks(draft);
  const blocking = checks.filter((check) => check.required && !check.ok);

  const dismissToast = useCallback(() => setToast(null), []);
  const notify = useCallback(
    (message: string, detail?: string, tone: ToastTone = "success") => {
      toastId.current += 1;
      setToast({ id: toastId.current, message, detail, tone });
    },
    [],
  );

  useEffect(() => {
    document.getElementById("main")?.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  useEffect(() => {
    return () => {
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
      if (registerTimer.current) window.clearTimeout(registerTimer.current);
    };
  }, []);

  function update(patch: Partial<AgentDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function applyTemplate(template: AgentTemplate) {
    setDraft((current) => templateDraft(template, current));
    setErrors({});
    notify("Template applied", `${template.name} · prompt, tools and guardrails loaded`);
  }

  function validateStep(index: number) {
    const next: Record<string, string> = {};
    if (index === 0) {
      if (draft.name.trim().length < 3) {
        next.name = "Give the agent a name of at least 3 characters.";
      }
      if (draft.description.trim().length < 10) {
        next.description = "Describe the agent's purpose in at least 10 characters.";
      }
    }
    if (index === 1) {
      if (draft.systemPrompt.trim().length < 40) {
        next.systemPrompt = "The system prompt needs at least 40 characters.";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function next() {
    if (!validateStep(step)) return;
    setStep((current) => Math.min(agentSteps.length - 1, current + 1));
  }

  function back() {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
  }

  function goTo(index: number) {
    if (index > step && !validateStep(step)) return;
    setErrors({});
    setStep(Math.min(agentSteps.length - 1, Math.max(0, index)));
  }

  function saveDraft() {
    setSaved(true);
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 2200);
    notify("Draft saved", "You can leave and resume this configuration later.");
  }

  function startRegistration() {
    if (blocking.length) {
      setStep(blocking[0].step);
      notify(
        "Configuration incomplete",
        `${blocking.length} required check${blocking.length === 1 ? "" : "s"} still open.`,
        "danger",
      );
      return;
    }
    setConfirmOpen(true);
  }

  function confirmRegistration() {
    setConfirmOpen(false);
    setRegistering(true);
    registerTimer.current = window.setTimeout(() => {
      setRegistering(false);
      setRegistered(true);
      notify(
        "Agent registered",
        `${draft.name || "Agent"} · v1.0.0 added to ${projectName}`,
      );
    }, 1200);
  }

  function reset() {
    setDraft(seedDraft(initialTemplateId));
    setErrors({});
    setStep(0);
    setRegistered(false);
  }

  if (registered) {
    return (
      <>
        <div className="flex min-h-[calc(100dvh-9rem)] items-center justify-center py-8">
          <div className="nf-card w-full max-w-[620px] p-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-success/30 bg-success-soft text-success">
              <Icon name="check" className="h-6 w-6" strokeWidth={2.4} />
            </span>
            <h1 className="mt-4 text-[20px] font-semibold tracking-[-0.02em] text-ink">
              Agent registered
            </h1>
            <p className="mx-auto mt-1.5 max-w-[440px] text-[12.5px] leading-relaxed text-muted">
              <span className="text-ink">{draft.name || "Your agent"}</span> is live
              as <span className="font-mono text-[11.5px] text-brand">v1.0.0</span>{" "}
              and bound to {projectName}. It is available to workflows immediately.
            </p>

            <div className="mx-auto mt-4 grid max-w-[420px] gap-1.5 text-left">
              {[
                ["Registry entry created", `${agentSteps.length} configuration sections`],
                [
                  "Execution policy updated",
                  `${draft.tools.length} tools · ${draft.knowledge.length} knowledge sources`,
                ],
                [
                  "Guardrails attached",
                  draft.guardrails.costLimit
                    ? `$${draft.guardrails.costAmount} ${draft.guardrails.costPeriod} ceiling`
                    : "No cost ceiling",
                ],
              ].map(([label, detail]) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-lg border border-line bg-elevated/30 px-2.5 py-2"
                >
                  <Icon name="check-circle" className="h-3.5 w-3.5 shrink-0 text-success" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-ink">{label}</p>
                    <p className="truncate text-[9.5px] text-subtle">{detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/agents"
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-brand-strong"
              >
                Open agent registry
                <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </Link>
              <Button size="lg" onClick={reset}>
                <Icon name="plus" className="h-3.5 w-3.5" />
                Register another agent
              </Button>
            </div>
          </div>
        </div>
        <ToastViewport toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-9rem)] flex-col">
      <nav className="mb-3 flex items-center gap-1.5 text-[11.5px] text-subtle" aria-label="Breadcrumb">
        <Link href="/agents" className="transition-colors hover:text-ink">
          Agents
        </Link>
        <Icon name="chevron-right" className="h-3 w-3" />
        <span className="text-muted">Register agent</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
            Register a new agent
          </h1>
          <p className="mt-1 max-w-[640px] text-[12.5px] leading-relaxed text-muted">
            Configure the agent&apos;s behavior, tools, knowledge and guardrails.
          </p>
        </div>
        <Link
          href="/agents"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-elevated px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:text-ink"
        >
          <Icon name="arrow-left" className="h-3.5 w-3.5" />
          Back to registry
        </Link>
      </div>

      <div className="mt-4">
        <AgentStepper current={step} onSelect={goTo} />
      </div>

      <div className="mt-4 flex-1 animate-fade-up" key={step}>
        <div className="min-w-0">
          {step === 0 ? (
            <BasicInfoStep
              draft={draft}
              update={update}
              errors={errors}
              onTemplate={applyTemplate}
            />
          ) : null}
          {step === 1 ? (
            <IntelligenceStep draft={draft} update={update} errors={errors} />
          ) : null}
          {step === 2 ? (
            <CapabilitiesStep
              draft={draft}
              update={update}
              onToast={(message, detail) => notify(message, detail)}
            />
          ) : null}
          {step === 3 ? (
            <GuardrailsStep draft={draft} update={update} projectName={projectName} />
          ) : null}
          {step === 4 ? (
            <ActivateStep
              draft={draft}
              projectName={projectName}
              checks={checks}
              onEditStep={goTo}
              onToast={(message, detail) => notify(message, detail)}
            />
          ) : null}
        </div>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 -mb-10 mt-5 border-t border-line bg-base/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="lg"
            onClick={() => (step === 0 ? undefined : back())}
            disabled={step === 0}
            className={cn(step === 0 && "invisible")}
          >
            <Icon name="arrow-left" className="h-3.5 w-3.5" />
            {step === 1
              ? "Back to agent details"
              : step === 4
                ? "Back to guardrails"
                : "Back"}
          </Button>

          <span className="hidden text-[10.5px] text-subtle sm:block">
            Step {step + 1} of {agentSteps.length} ·{" "}
            {checks.filter((check) => check.ok).length}/{checks.length} checks passing
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Link
              href="/agents"
              className="inline-flex h-9 items-center rounded-[10px] border border-line-strong bg-elevated px-4 text-[12.5px] font-medium text-ink transition-colors hover:bg-overlay"
            >
              Cancel
            </Link>

            <Button size="lg" onClick={saveDraft}>
              <Icon name={saved ? "check" : "save"} className="h-3.5 w-3.5" />
              {saved ? "Draft saved" : "Save as draft"}
            </Button>

            {step < agentSteps.length - 1 ? (
              <button
                type="button"
                onClick={next}
                className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-brand px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-strong"
              >
                Next: {agentSteps[step + 1].label}
                <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={startRegistration}
                disabled={registering}
                className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-brand px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-strong disabled:pointer-events-none disabled:opacity-70"
              >
                {registering ? (
                  <>
                    <Icon name="loader" className="h-3.5 w-3.5 animate-spin" />
                    Registering…
                  </>
                ) : (
                  <>
                    Register agent
                    <Icon name="arrow-right" className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Register this agent?"
        subtitle="Registration publishes v1.0.0 to the project execution policy."
        width={500}
        footer={
          <>
            <Button size="md" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={confirmRegistration}>
              <Icon name="check" className="h-3.5 w-3.5" />
              Register agent
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <div className="flex items-start gap-2.5 rounded-lg border border-line bg-elevated/40 px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
              <Icon name="bot" className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-ink">
                {draft.name || "Untitled agent"}
              </p>
              <p className="truncate text-[10.5px] text-subtle">
                {draft.category} · {draft.provider} · {draft.model}
              </p>
            </div>
          </div>
          <p className="text-[11.5px] leading-relaxed text-muted">
            The agent joins <span className="text-ink">{projectName}</span> with{" "}
            {draft.tools.length} tools and{" "}
            {knowledgeSources.filter((source) => draft.knowledge.includes(source.id)).length}{" "}
            indexed knowledge sources. You can pause it from the registry at any time.
          </p>
          <div className="flex flex-wrap gap-1">
            {draft.tools.slice(0, 6).map((tool) => (
              <span
                key={tool}
                className="rounded border border-line bg-elevated px-1.5 py-0.5 text-[9.5px] text-muted"
              >
                {agentTools.find((candidate) => candidate.id === tool)?.name ?? tool}
              </span>
            ))}
          </div>
        </div>
      </Dialog>

      <ToastViewport toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
