"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { projects } from "@/lib/data";
import { Icon } from "@/components/ui/icon";
import { Stepper } from "./stepper";
import { StepDetails, TemplateCard, DeploymentCard, type DetailsErrors } from "./step-details";
import { StepRequirements } from "./step-requirements";
import { StepTechnology } from "./step-technology";
import { StepDeployment } from "./step-deployment";
import { StepReview } from "./step-review";
import { STEPS, initialDraft, slugify, type Draft } from "./draft";

const keyPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function CreateProjectWizard() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [errors, setErrors] = useState<DetailsErrors>({});
  const [saved, setSaved] = useState(false);
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(false);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  useEffect(() => {
    document.getElementById("main")?.scrollTo({ top: 0 });
  }, [step]);

  useEffect(() => {
    return () => {
      if (savedTimer.current) clearTimeout(savedTimer.current);
    };
  }, []);

  function saveDraft() {
    setSaved(true);
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(false), 2000);
  }

  function next() {
    if (step === 0) {
      const nextErrors: DetailsErrors = {};
      if (!draft.name.trim()) nextErrors.name = "A project name is required.";
      if (!keyPattern.test(draft.key) || draft.key.length < 2) {
        nextErrors.key = "Use lowercase letters, numbers and dashes.";
      } else if (draft.key.length > 32) {
        nextErrors.key = "Keep the key under 32 characters.";
      }
      if (!draft.description.trim()) {
        nextErrors.description = "Add a short description.";
      }
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) return;
      setStep(1);
      return;
    }

    if (step === 4) {
      setCreating(true);
      setTimeout(() => {
        setCreating(false);
        setCreated(true);
      }, 1000);
      return;
    }

    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  function reset() {
    setDraft(initialDraft);
    setErrors({});
    setStep(0);
    setCreated(false);
  }

  const exists = projects.some((p) => p.slug === draft.key);

  if (created) {
    return (
      <div className="flex min-h-[calc(100dvh-7rem)] items-center justify-center py-8">
        <div className="nf-card w-full max-w-[600px] p-7 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-success/30 bg-success-soft text-success">
            <Icon name="check" className="h-6 w-6" strokeWidth={2.4} />
          </span>
          <h1 className="mt-4 text-[20px] font-semibold tracking-[-0.02em] text-ink">
            Project created
          </h1>
          <p className="mx-auto mt-1.5 max-w-[420px] text-[12.5px] leading-relaxed text-muted">
            <span className="text-ink">{draft.name}</span> is provisioned. Upload
            the BRD to start requirement mapping and the G1 review.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {[
              ["Workspace provisioned", "check"],
              [draft.brd ? "BRD queued" : "BRD pending", draft.brd ? "check" : "clock"],
              ["G1 queued", "shield"],
            ].map(([text, icon]) => (
              <span
                key={text}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated/60 px-2.5 py-1 text-[11px] text-muted"
              >
                <Icon name={icon} className="h-3 w-3 text-brand" />
                {text}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {exists ? (
              <Link
                href={`/p/${draft.key}/overview`}
                className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-brand px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-brand-strong"
              >
                Open project workspace
                <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </Link>
            ) : null}
            <Link
              href="/projects"
              className="inline-flex h-9 items-center rounded-[10px] border border-line-strong bg-elevated px-4 text-[12.5px] font-medium text-ink transition-colors hover:bg-overlay"
            >
              All projects
            </Link>
          </div>

          <button
            type="button"
            onClick={reset}
            className="mt-4 text-[11.5px] font-medium text-brand transition-colors hover:text-brand-strong"
          >
            Create another project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col">
      <div className="flex items-start gap-3">
        <Link
          href="/projects"
          aria-label="Back to projects"
          className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated/60 text-muted transition-colors hover:border-line-strong hover:text-ink"
        >
          <Icon name="arrow-left" className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.03em] text-ink">
            Create Project
          </h1>
          <p className="mt-1 max-w-[680px] text-[12.5px] leading-relaxed text-muted">
            Onboard a new project by providing business requirements, repository,
            and deployment configuration.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <Stepper steps={[...STEPS]} current={step} onSelect={setStep} />
      </div>

      <div className="mt-5 flex-1">
        {step === 0 ? (
          <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <StepDetails draft={draft} update={update} errors={errors} />
            <div className="space-y-3">
              <TemplateCard draft={draft} update={update} />
              <DeploymentCard draft={draft} update={update} />
            </div>
          </div>
        ) : null}

        {step === 1 ? <StepRequirements draft={draft} update={update} /> : null}

        {step === 2 ? (
          <StepTechnology draft={draft} update={update} onEdit={setStep} />
        ) : null}

        {step === 3 ? <StepDeployment draft={draft} update={update} /> : null}

        {step === 4 ? (
          <StepReview draft={draft} update={update} onEdit={setStep} />
        ) : null}
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 -mb-10 mt-5 border-t border-line bg-base/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/projects"
            className="inline-flex h-9 items-center rounded-[10px] border border-line-strong bg-elevated px-4 text-[12.5px] font-medium text-ink transition-colors hover:bg-overlay"
          >
            Cancel
          </Link>

          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line-strong bg-elevated px-4 text-[12.5px] font-medium text-ink transition-colors hover:bg-overlay"
            >
              <Icon name="arrow-left" className="h-3.5 w-3.5" />
              Back
            </button>
          ) : null}

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={saveDraft}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-line-strong bg-elevated px-4 text-[12.5px] font-medium text-ink transition-colors hover:bg-overlay"
            >
              <Icon name={saved ? "check" : "save"} className="h-3.5 w-3.5" />
              {saved ? "Draft saved" : "Save as Draft"}
            </button>

            <button
              type="button"
              onClick={next}
              disabled={creating}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#2f6bff] via-[#4d5cff] to-[#7b5cff] px-4 text-[12.5px] font-semibold text-white shadow-[0_12px_28px_-16px_rgba(80,90,255,0.95)] transition-all hover:brightness-110 disabled:pointer-events-none disabled:opacity-70",
              )}
            >
              {creating ? (
                <>
                  <Icon name="loader" className="h-3.5 w-3.5 animate-spin" />
                  Creating…
                </>
              ) : (
                <>
                  {step === 0
                    ? "Next: Upload BRD"
                    : step === 1
                      ? "Next: Technology & Template"
                      : step === 2
                        ? "Next: Deployment"
                        : step === 3
                          ? "Next: Review & Create"
                          : "Create Project"}
                  <Icon name="arrow-right" className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
