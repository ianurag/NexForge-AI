"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { WizardCard } from "./wizard-card";
import { Field, TextInput } from "./fields";
import {
  authProviders,
  backends,
  databases,
  frontends,
  owners,
  policies,
  projectTypes,
  runtimes,
  templateOptions,
  templates,
  visibilityOptions,
  type Draft,
  type Policy,
} from "./draft";

function SummaryRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <dt className="shrink-0 text-[11.5px] text-subtle">{label}</dt>
      <dd className="min-w-0 text-right text-[11.5px] font-medium text-ink">{value}</dd>
    </div>
  );
}

export function StepReview({
  draft,
  update,
  onEdit,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  onEdit: (step: number) => void;
}) {
  const label = (list: { value: string; label: string }[], value: string) =>
    list.find((o) => o.value === value)?.label ?? "—";

  const template = templates.find((t) => t.id === draft.template) ?? templates[0];
  const type = projectTypes.find((t) => t.id === draft.type)?.label ?? "—";
  const owner = owners.find((o) => o.value === draft.owner)?.label ?? "—";
  const visibility =
    visibilityOptions.find((v) => v.value === draft.visibility)?.label ?? "—";
  const deployment = label(templateOptions, draft.deployTemplate);
  const runtime = label(runtimes, draft.runtime);

  const checks = [
    { ok: draft.name.trim().length > 0 && draft.key.length > 0, text: "Name and key reserved" },
    { ok: !!owner, text: "Business owner assigned" },
    { ok: true, text: "Template scaffold ready" },
    { ok: !!draft.brd, text: draft.brd ? "BRD attached" : "BRD can be added later", soft: true },
    { ok: draft.environments.production, text: "Production target configured", soft: true },
    { ok: draft.governance.budget !== "", text: "Budget ceiling set" },
  ];

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <WizardCard
          icon="list-checks"
          title="Review Project"
          subtitle="Confirm the details. Everything remains editable after creation."
        >
          <div className="divide-y divide-line">
            <section className="pb-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="nf-eyebrow">Project</h3>
                <button
                  type="button"
                  onClick={() => onEdit(0)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand-strong"
                >
                  Edit
                  <Icon name="arrow-right" className="h-3 w-3" />
                </button>
              </div>
              <dl className="mt-1">
                <SummaryRow label="Name" value={draft.name || "Untitled project"} />
                <SummaryRow
                  label="Key"
                  value={
                    <span className="font-mono text-[10.5px] text-muted">{draft.key}</span>
                  }
                />
                <SummaryRow label="Owner" value={owner} />
                <SummaryRow label="Type" value={type} />
                <SummaryRow label="Visibility" value={visibility} />
                <SummaryRow
                  label="Tags"
                  value={
                    draft.tags.length ? (
                      <span className="inline-flex flex-wrap justify-end gap-1">
                        {draft.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-line bg-elevated px-1.5 py-0.5 text-[10px] font-normal text-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </span>
                    ) : (
                      "—"
                    )
                  }
                />
              </dl>
            </section>

            <section className="py-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="nf-eyebrow">Requirements</h3>
                <button
                  type="button"
                  onClick={() => onEdit(1)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand-strong"
                >
                  Edit
                  <Icon name="arrow-right" className="h-3 w-3" />
                </button>
              </div>
              <dl className="mt-1">
                <SummaryRow
                  label="BRD"
                  value={
                    draft.brd ? (
                      draft.brd.name
                    ) : (
                      <span className="text-warn">Not attached</span>
                    )
                  }
                />
                <SummaryRow
                  label="Source anchors"
                  value={draft.intake.anchors ? "Preserved" : "Off"}
                />
                <SummaryRow
                  label="Auto SRS / RTM"
                  value={draft.intake.srs ? "After G1" : "Manual"}
                />
              </dl>
            </section>

            <section className="py-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="nf-eyebrow">Technology</h3>
                <button
                  type="button"
                  onClick={() => onEdit(2)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand-strong"
                >
                  Edit
                  <Icon name="arrow-right" className="h-3 w-3" />
                </button>
              </div>
              <dl className="mt-1">
                <SummaryRow label="Template" value={template.label} />
                <SummaryRow label="Frontend" value={label(frontends, draft.stack.frontend)} />
                <SummaryRow label="Backend" value={label(backends, draft.stack.backend)} />
                <SummaryRow label="Database" value={label(databases, draft.stack.database)} />
                <SummaryRow label="Auth" value={label(authProviders, draft.stack.auth)} />
              </dl>
            </section>

            <section className="pt-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="nf-eyebrow">Deployment</h3>
                <button
                  type="button"
                  onClick={() => onEdit(3)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand-strong"
                >
                  Edit
                  <Icon name="arrow-right" className="h-3 w-3" />
                </button>
              </div>
              <dl className="mt-1">
                <SummaryRow label="Target" value={deployment} />
                <SummaryRow label="Region" value={draft.environments.region} />
                <SummaryRow
                  label="URL"
                  value={
                    <span className="font-mono text-[10.5px] text-muted">
                      {draft.urlAlias}.nexforge.ai
                    </span>
                  }
                />
                <SummaryRow label="Runtime" value={runtime} />
              </dl>
            </section>
          </div>
        </WizardCard>

        <WizardCard
          icon="shield-check"
          title="Governance"
          subtitle="Approval gates and the per-run budget ceiling."
        >
          <div className="space-y-2">
            {policies.map((policy) => {
              const active = draft.governance.policy === policy.id;
              return (
                <button
                  key={policy.id}
                  type="button"
                  onClick={() =>
                    update({
                      governance: { ...draft.governance, policy: policy.id as Policy },
                    })
                  }
                  aria-pressed={active}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                    active
                      ? "border-brand/40 bg-brand-soft"
                      : "border-line bg-elevated/25 hover:border-line-strong hover:bg-elevated/45",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border",
                      active ? "border-[4px] border-brand bg-surface" : "border-line-strong",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-medium text-ink">
                      {policy.name}
                    </span>
                    <span className="block text-[10.5px] text-subtle">{policy.hint}</span>
                  </span>
                  {active ? (
                    <Icon name="check" className="mt-0.5 h-3.5 w-3.5 text-brand" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field
              label="Budget ceiling (USD)"
              htmlFor="governance-budget"
              info="Hard stop per run. Escalates to the owner at 80%."
            >
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-subtle">
                  $
                </span>
                <TextInput
                  id="governance-budget"
                  inputMode="numeric"
                  className="pl-6"
                  value={draft.governance.budget}
                  onChange={(e) =>
                    update({
                      governance: {
                        ...draft.governance,
                        budget: e.target.value.replace(/\D/g, "").slice(0, 5),
                      },
                    })
                  }
                />
              </div>
            </Field>
            <Field label="Escalation threshold">
              <div className="flex h-9 items-center rounded-lg border border-line bg-elevated/30 px-3 text-[12px] text-muted">
                80% of ceiling
              </div>
            </Field>
          </div>
        </WizardCard>
      </div>

      <div className="space-y-3">
        <WizardCard
          icon="check-circle"
          title="Ready to Create"
          subtitle="Readiness checks run before provisioning starts."
        >
          <ul className="space-y-2.5">
            {checks.map((check) => (
              <li key={check.text} className="flex items-start gap-2 text-[11.5px]">
                <Icon
                  name={check.ok ? "check-circle" : "alert-triangle"}
                  className={cn(
                    "mt-px h-3.5 w-3.5 shrink-0",
                    check.ok ? "text-success" : check.soft ? "text-warn" : "text-danger",
                  )}
                />
                <span className={cn(check.ok ? "text-muted" : "text-warn")}>
                  {check.text}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 rounded-lg border border-line bg-elevated/30 px-3 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-subtle">Per-run ceiling</span>
              <span className="font-mono text-[12px] font-medium text-ink">
                ${draft.governance.budget || "0"}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span className="text-[11px] text-subtle">Approval policy</span>
              <span className="text-[11px] font-medium text-ink">
                {policies.find((p) => p.id === draft.governance.policy)?.name}
              </span>
            </div>
          </div>
        </WizardCard>

        <WizardCard
          icon="rocket"
          title="What Happens Next"
          subtitle="Provisioning completes in under a minute."
        >
          <ol className="space-y-3">
            {[
              [
                "Workspace provisioned",
                "Repository, sandbox, secret scope and budget are created.",
              ],
              [
                draft.brd ? "BRD intake starts" : "BRD intake waits",
                draft.brd
                  ? "Source anchors are parsed and the analysis supervisor is queued."
                  : "Upload a BRD from the workspace to start requirement mapping.",
              ],
              [
                "Owner notified",
                "The G1 packet lands in the approvals queue for sign-off.",
              ],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-elevated font-mono text-[10px] text-subtle">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-ink">{title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </WizardCard>
      </div>
    </div>
  );
}
