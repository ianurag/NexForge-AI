"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { WizardCard } from "./wizard-card";
import { Field, Select, TextInput, Toggle } from "./fields";
import {
  authProviders,
  backends,
  branches,
  databases,
  frontends,
  templates,
  type Draft,
} from "./draft";

export function StepTechnology({
  draft,
  update,
  onEdit,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  onEdit: (step: number) => void;
}) {
  const [readme, setReadme] = useState(true);
  const template = templates.find((t) => t.id === draft.template) ?? templates[0];
  const languages: Record<string, string> = {
    fullstack: "TypeScript · Python",
    enterprise: "TypeScript · Java",
    api: "Python",
    microservices: "Java · Kotlin",
    custom: "—",
  };

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <WizardCard
          icon="code"
          title="Technology Stack"
          subtitle="Versions and frameworks the build agents will target."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Frontend">
              <Select
                ariaLabel="Frontend framework"
                value={draft.stack.frontend}
                onChange={(frontend) => update({ stack: { ...draft.stack, frontend } })}
                options={frontends}
                icon="monitor"
              />
            </Field>
            <Field label="Backend">
              <Select
                ariaLabel="Backend framework"
                value={draft.stack.backend}
                onChange={(backend) => update({ stack: { ...draft.stack, backend } })}
                options={backends}
                icon="server"
              />
            </Field>
            <Field label="Database">
              <Select
                ariaLabel="Database"
                value={draft.stack.database}
                onChange={(database) => update({ stack: { ...draft.stack, database } })}
                options={databases}
                icon="database"
              />
            </Field>
            <Field label="Authentication">
              <Select
                ariaLabel="Authentication"
                value={draft.stack.auth}
                onChange={(auth) => update({ stack: { ...draft.stack, auth } })}
                options={authProviders}
                icon="lock"
              />
            </Field>
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-snug text-subtle">
            <Icon name="info" className="mt-px h-3 w-3 shrink-0" />
            Prefilled from the{" "}
            <span className="text-muted">{template.label}</span> template. Change
            anything that deviates from the standard stack.
          </p>
        </WizardCard>

        <WizardCard
          icon="git-branch"
          title="Repository & Branch"
          subtitle="Where source control lives and what the agents may push to."
        >
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Field label="Git Repository URL" htmlFor="tech-repo">
              <TextInput
                id="tech-repo"
                value={draft.repo}
                onChange={(e) => update({ repo: e.target.value })}
                icon="github"
                valid={/^https?:\/\/[^\s]+\/[^\s]+$/.test(draft.repo)}
                spellCheck={false}
              />
            </Field>
            <Field label="Default Branch">
              <Select
                ariaLabel="Default branch"
                value={draft.buildAlias}
                onChange={(buildAlias) => update({ buildAlias })}
                options={branches}
                icon="git-branch"
              />
            </Field>
          </div>

          <div className="mt-4 border-t border-line pt-3.5">
            <Toggle
              checked={readme}
              onChange={setReadme}
              label="Initialise with README and CI workflow"
              hint="Adds a starter README, CODEOWNERS and a GitHub Actions pipeline."
            />
          </div>
        </WizardCard>
      </div>

      <div className="space-y-3">
        <WizardCard
          icon="layers"
          title="Selected Template"
          subtitle="Scaffolding the first build task will start from."
        >
          <div className="flex items-center gap-3 rounded-lg border border-brand/40 bg-brand-soft px-3 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-brand/30 bg-surface/40 text-brand">
              <Icon name={template.icon} className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-ink">{template.label}</p>
              <p className="text-[10.5px] text-muted">{template.hint}</p>
            </div>
          </div>

          <dl className="mt-3 space-y-2 text-[11.5px]">
            {[
              ["Languages", languages[draft.template] ?? "—"],
              ["Layout", "apps/web · services/api"],
              ["Includes", "Dockerfile · CI · tests"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-3">
                <dt className="text-subtle">{label}</dt>
                <dd className="text-right font-mono text-[10.5px] text-muted">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => onEdit(0)}
            className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-brand transition-colors hover:text-brand-strong"
          >
            Change template
            <Icon name="arrow-right" className="h-3 w-3" />
          </button>
        </WizardCard>

        <WizardCard
          icon="shield-check"
          title="Standards Applied"
          subtitle="Enforced in generated code and in CI."
        >
          <ul className="grid grid-cols-2 gap-x-3 gap-y-2">
            {[
              "ESLint + Prettier",
              "Vitest + Playwright",
              "Ruff + pytest",
              "GitHub Actions CI",
              "Dependabot",
              "CODEOWNERS",
            ].map((item) => (
              <li
                key={item}
                className="flex items-start gap-1.5 text-[11px] leading-snug text-muted"
              >
                <Icon
                  name="check-circle"
                  className="mt-px h-3.5 w-3.5 shrink-0 text-success"
                />
                {item}
              </li>
            ))}
          </ul>
        </WizardCard>
      </div>
    </div>
  );
}
