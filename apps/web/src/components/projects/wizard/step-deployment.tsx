"use client";

import { Icon } from "@/components/ui/icon";
import { WizardCard } from "./wizard-card";
import { Field, Select, TextInput, Toggle } from "./fields";
import { instanceSizes, regions, type Draft } from "./draft";

export function StepDeployment({
  draft,
  update,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
}) {
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <WizardCard
          icon="globe"
          title="Environments"
          subtitle="Targets the pipeline may deploy to. Production stays gated."
        >
          <div className="space-y-2">
            <div className="rounded-lg border border-line bg-elevated/25 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warn" />
                  <div>
                    <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium text-ink">
                      Staging
                      <span className="rounded bg-warn-soft px-1.5 py-0.5 text-[9.5px] font-medium text-warn">
                        Auto-deploy
                      </span>
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-muted">
                      Deploys on every merge to {draft.buildAlias}.
                    </p>
                  </div>
                </div>
                <Toggle
                  compact
                  checked={draft.environments.staging}
                  onChange={(staging) =>
                    update({ environments: { ...draft.environments, staging } })
                  }
                  label="Staging environment"
                />
              </div>
            </div>

            <div className="rounded-lg border border-line bg-elevated/25 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                  <div>
                    <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium text-ink">
                      Production
                      <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[9.5px] font-medium text-brand">
                        Gated · G4
                      </span>
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-muted">
                      Requires a green test packet and G4 sign-off.
                    </p>
                  </div>
                </div>
                <Toggle
                  compact
                  checked={draft.environments.production}
                  onChange={(production) =>
                    update({ environments: { ...draft.environments, production } })
                  }
                  label="Production environment"
                />
              </div>
            </div>
          </div>

          <div className="mt-3">
            <Field label="Default Region">
              <Select
                ariaLabel="Default region"
                value={draft.environments.region}
                onChange={(region) =>
                  update({ environments: { ...draft.environments, region } })
                }
                options={regions}
                icon="globe"
              />
            </Field>
          </div>
        </WizardCard>

        <WizardCard
          icon="server"
          title="Runtime & Scaling"
          subtitle="Resource shape applied to every deployment target."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Instance Size">
              <Select
                ariaLabel="Instance size"
                value={draft.advanced.instance}
                onChange={(instance) =>
                  update({ advanced: { ...draft.advanced, instance } })
                }
                options={instanceSizes}
                icon="server"
              />
            </Field>
            <Field label="Health Check Path">
              <TextInput
                value={draft.advanced.healthPath}
                onChange={(e) =>
                  update({ advanced: { ...draft.advanced, healthPath: e.target.value } })
                }
                spellCheck={false}
              />
            </Field>
            <Field label="Min Replicas">
              <TextInput
                inputMode="numeric"
                value={draft.advanced.minReplicas}
                onChange={(e) =>
                  update({
                    advanced: {
                      ...draft.advanced,
                      minReplicas: e.target.value.replace(/\D/g, "").slice(0, 2),
                    },
                  })
                }
              />
            </Field>
            <Field label="Max Replicas">
              <TextInput
                inputMode="numeric"
                value={draft.advanced.maxReplicas}
                onChange={(e) =>
                  update({
                    advanced: {
                      ...draft.advanced,
                      maxReplicas: e.target.value.replace(/\D/g, "").slice(0, 3),
                    },
                  })
                }
              />
            </Field>
          </div>
        </WizardCard>
      </div>

      <div className="space-y-3">
        <WizardCard
          icon="settings"
          title="Environment Variables"
          subtitle="Injected at build and runtime. Secrets live in the vault."
        >
          <div className="space-y-2">
            {draft.envVars.map((item, i) => (
              <div key={`${item.key}-${i}`} className="flex items-center gap-2">
                <input
                  value={item.key}
                  onChange={(e) => {
                    const next = [...draft.envVars];
                    next[i] = { ...item, key: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "") };
                    update({ envVars: next });
                  }}
                  aria-label={`Variable ${i + 1} name`}
                  placeholder="KEY"
                  className="h-8 w-[42%] min-w-0 rounded-md border border-line bg-elevated/50 px-2 font-mono text-[10.5px] text-ink outline-none focus:border-brand/60"
                />
                <input
                  value={item.value}
                  onChange={(e) => {
                    const next = [...draft.envVars];
                    next[i] = { ...item, value: e.target.value };
                    update({ envVars: next });
                  }}
                  aria-label={`Variable ${i + 1} value`}
                  placeholder="value"
                  className="h-8 min-w-0 flex-1 rounded-md border border-line bg-elevated/50 px-2 font-mono text-[10.5px] text-ink outline-none focus:border-brand/60"
                />
                <button
                  type="button"
                  onClick={() =>
                    update({ envVars: draft.envVars.filter((_, idx) => idx !== i) })
                  }
                  aria-label={`Remove variable ${item.key || i + 1}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent text-subtle transition-colors hover:border-line hover:bg-elevated hover:text-danger"
                >
                  <Icon name="trash" className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              update({ envVars: [...draft.envVars, { key: "", value: "" }] })
            }
            className="mt-2 inline-flex h-7 items-center gap-1 rounded-md border border-dashed border-line-strong px-2 text-[11.5px] text-muted transition-colors hover:border-brand/40 hover:text-ink"
          >
            <Icon name="plus" className="h-3 w-3" />
            Add variable
          </button>

          <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-snug text-subtle">
            <Icon name="lock" className="mt-px h-3 w-3 shrink-0" />
            Values marked secret are stored in the workspace vault and never
            echoed in build logs.
          </p>
        </WizardCard>

        <WizardCard
          icon="shield"
          title="Production Guardrail"
          subtitle="Non-negotiable checks before a production release."
        >
          <ul className="space-y-2">
            {[
              "Test packet green, coverage ≥ 85%",
              "No critical or high vulnerabilities",
              "Rollback plan attached to the release",
              "G4 approval by the business owner",
            ].map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-[11px] leading-snug text-muted"
              >
                <Icon
                  name="shield-check"
                  className="mt-px h-3.5 w-3.5 shrink-0 text-brand"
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
