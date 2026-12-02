"use client";

import { useRef, useState } from "react";
import { cn, initials } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { WizardCard } from "./wizard-card";
import {
  Chip,
  DomainInput,
  Field,
  Select,
  TextArea,
  TextInput,
} from "./fields";
import {
  branches,
  buildLocations,
  formatBytes,
  instanceSizes,
  owners,
  projectTypes,
  regions,
  runtimes,
  slugify,
  templateOptions,
  templates,
  visibilityOptions,
  type Draft,
} from "./draft";

export type DetailsErrors = Partial<Record<"name" | "key" | "description", string>>;

const keyPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function StepDetails({
  draft,
  update,
  errors,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
  errors: DetailsErrors;
}) {
  const [keyLocked, setKeyLocked] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [tagValue, setTagValue] = useState("");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const logoInput = useRef<HTMLInputElement>(null);

  const keyValid = keyPattern.test(draft.key) && draft.key.length >= 2;
  const repoValid = /^https?:\/\/[^\s]+\/[^\s]+$/.test(draft.repo);
  const marks = initials(draft.name) || "NF";

  function setName(name: string) {
    update(keyLocked ? { name } : { name, key: slugify(name) });
  }

  function addTag() {
    const tag = tagValue.trim().replace(/,$/, "");
    if (!tag) return setTagOpen(false);
    if (!draft.tags.includes(tag) && draft.tags.length < 8) {
      update({ tags: [...draft.tags, tag] });
    }
    setTagValue("");
    setTagOpen(false);
  }

  return (
    <div className="space-y-3">
      <WizardCard
        icon="file-text"
        title="Project Information"
        subtitle="Provide the basic details for your project."
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <Field label="Project Name" htmlFor="project-name" required>
              <TextInput
                id="project-name"
                value={draft.name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Customer Portal Revamp"
                invalid={!!errors.name}
              />
              {errors.name ? (
                <p className="mt-1 text-[10.5px] text-danger">{errors.name}</p>
              ) : null}
            </Field>

            <Field
              label="Project Key (Alias)"
              htmlFor="project-key"
              required
              info="Used in URLs, the CLI and API paths. Lowercase letters, numbers and dashes."
            >
              <TextInput
                id="project-key"
                value={draft.key}
                onChange={(e) => {
                  setKeyLocked(true);
                  update({ key: slugify(e.target.value) });
                }}
                placeholder="customer-portal"
                valid={keyValid}
                invalid={!!errors.key}
                spellCheck={false}
              />
              {errors.key ? (
                <p className="mt-1 text-[10.5px] text-danger">{errors.key}</p>
              ) : null}
            </Field>
          </div>

          <Field label="Description" htmlFor="project-description" required>
            <div className="relative">
              <TextArea
                id="project-description"
                rows={3}
                maxLength={500}
                value={draft.description}
                onChange={(e) => update({ description: e.target.value })}
                placeholder="What is this project for?"
                invalid={!!errors.description}
                className="pb-6"
              />
              <span className="pointer-events-none absolute bottom-2 right-3 font-mono text-[10px] text-subtle">
                {draft.description.length}/500
              </span>
            </div>
            {errors.description ? (
              <p className="mt-1 text-[10.5px] text-danger">{errors.description}</p>
            ) : null}
          </Field>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <Field label="Project Logo">
              <input
                ref={logoInput}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) update({ logo: { name: file.name, size: file.size } });
                  e.target.value = "";
                }}
              />
              {draft.logo ? (
                <div className="flex items-center gap-3 rounded-lg border border-line bg-elevated/30 p-2">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#3d7bff] via-[#5b6cff] to-[#8b5cf6] text-[14px] font-bold tracking-tight text-white shadow-[0_4px_14px_-6px_rgba(61,123,255,0.9)]">
                    {marks}
                  </span>
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate text-[12px] font-medium text-ink">
                      {draft.logo.name}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-subtle">
                      512 × 512 · {formatBytes(draft.logo.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => logoInput.current?.click()}
                    aria-label="Replace logo"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-muted transition-colors hover:border-line-strong hover:text-ink"
                  >
                    <Icon name="upload" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => update({ logo: null })}
                    aria-label="Remove logo"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-danger/30 bg-danger-soft text-danger transition-colors hover:bg-danger/15"
                  >
                    <Icon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => logoInput.current?.click()}
                  className="flex w-full items-center gap-3 rounded-lg border border-dashed border-line-strong bg-elevated/20 px-3 py-2.5 text-left transition-colors hover:border-brand/40 hover:bg-elevated/40"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-subtle">
                    <Icon name="image" className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-medium text-ink">
                      Upload logo
                    </span>
                    <span className="block text-[10.5px] text-subtle">
                      PNG, JPG or SVG · square, up to 2 MB
                    </span>
                  </span>
                </button>
              )}
            </Field>

            <Field label="Business Owner">
              <Select
                ariaLabel="Business owner"
                value={draft.owner}
                onChange={(owner) => update({ owner })}
                options={owners}
                icon="user"
              />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <Field label="Git Repository URL (Optional)" htmlFor="project-repo">
              <TextInput
                id="project-repo"
                value={draft.repo}
                onChange={(e) => update({ repo: e.target.value })}
                placeholder="https://github.com/org/repo"
                icon="github"
                valid={repoValid}
                spellCheck={false}
              />
            </Field>

            <Field label="Project Visibility">
              <Select
                ariaLabel="Project visibility"
                value={draft.visibility}
                onChange={(visibility) => update({ visibility })}
                options={visibilityOptions}
              />
            </Field>
          </div>

          <Field label="Tags" info="Tags make projects easier to filter across the portfolio.">
            <div className="flex flex-wrap items-center gap-1.5">
              {draft.tags.map((tag) => (
                <Chip
                  key={tag}
                  onRemove={() => update({ tags: draft.tags.filter((t) => t !== tag) })}
                >
                  {tag}
                </Chip>
              ))}
              {tagOpen ? (
                <input
                  autoFocus
                  value={tagValue}
                  onChange={(e) => setTagValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                    if (e.key === "Escape") {
                      setTagOpen(false);
                      setTagValue("");
                    }
                  }}
                  onBlur={addTag}
                  maxLength={24}
                  placeholder="Tag name"
                  aria-label="New tag"
                  className="h-7 w-28 rounded-md border border-brand/50 bg-elevated px-2 text-[11.5px] text-ink outline-none placeholder:text-subtle"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setTagOpen(true)}
                  disabled={draft.tags.length >= 8}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-dashed border-line-strong px-2 text-[11.5px] text-muted transition-colors hover:border-brand/40 hover:text-ink disabled:opacity-50"
                >
                  <Icon name="plus" className="h-3 w-3" />
                  Add Tag
                </button>
              )}
            </div>
          </Field>
        </div>
      </WizardCard>

      <WizardCard
        icon="rocket"
        title="Project Type"
        subtitle="Select the nature of the application you want to build."
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {projectTypes.map((type) => {
            const active = draft.type === type.id;
            return (
              <button
                key={type.id}
                type="button"
                aria-pressed={active}
                onClick={() => update({ type: type.id })}
                className={cn(
                  "relative flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-lg border px-2 py-3 transition-all duration-150",
                  active
                    ? "border-brand/60 bg-brand-soft text-ink shadow-[0_0_0_1px_rgba(34,211,238,0.18),0_10px_26px_-18px_rgba(61,123,255,0.9)]"
                    : "border-line bg-elevated/25 text-muted hover:border-line-strong hover:bg-elevated/50 hover:text-ink",
                )}
              >
                <Icon
                  name={type.icon}
                  className={cn("h-[19px] w-[19px]", active ? "text-brand" : "text-subtle")}
                  strokeWidth={1.6}
                />
                <span className="text-center text-[11px] font-medium leading-tight">
                  {type.label}
                </span>
                {active ? (
                  <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white">
                    <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </WizardCard>
    </div>
  );
}

export function TemplateCard({
  draft,
  update,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
}) {
  return (
    <WizardCard
      icon="layers"
      title="Project Template"
      subtitle="Choose a pre-defined template to accelerate setup with best practices."
      action={
        <button
          type="button"
          className="inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-medium text-brand transition-colors hover:text-brand-strong"
        >
          Template Library
          <Icon name="external-link" className="h-3 w-3" />
        </button>
      }
    >
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {templates.map((template) => {
          const active = draft.template === template.id;
          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={active}
              onClick={() => update({ template: template.id })}
              className={cn(
                "relative flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-lg border px-1.5 py-3 text-center transition-all duration-150",
                active
                  ? "border-brand/60 bg-brand-soft shadow-[0_0_0_1px_rgba(34,211,238,0.18),0_12px_28px_-20px_rgba(61,123,255,0.95)]"
                  : "border-line bg-elevated/25 hover:border-line-strong hover:bg-elevated/50",
              )}
            >
              <Icon
                name={template.icon}
                className={cn("h-[19px] w-[19px]", active ? "text-brand" : "text-subtle")}
                strokeWidth={1.6}
              />
              <span className="flex flex-col gap-0.5">
                <span
                  className={cn(
                    "text-[10.5px] font-semibold leading-tight",
                    active ? "text-ink" : "text-muted",
                  )}
                >
                  {template.label}
                </span>
                <span className="text-[9.5px] leading-tight text-subtle">
                  {template.hint}
                </span>
              </span>
              {active ? (
                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white">
                  <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </WizardCard>
  );
}

export function DeploymentCard({
  draft,
  update,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <WizardCard
      icon="cloud"
      title="Deployment Configuration"
      subtitle="Define how and where your application will be built and deployed."
    >
      <div className="space-y-3">
        <Field label="Deployment Template">
          <Select
            ariaLabel="Deployment template"
            value={draft.deployTemplate}
            onChange={(deployTemplate) => update({ deployTemplate })}
            options={templateOptions}
            icon="cloud"
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Build Location" required info="Where CI runs for this project.">
            <Select
              ariaLabel="Build location"
              value={draft.buildLocation}
              onChange={(buildLocation) => update({ buildLocation })}
              options={buildLocations}
              icon="github"
            />
          </Field>

          <Field label="Build Alias / Branch" required>
            <Select
              ariaLabel="Build alias or branch"
              value={draft.buildAlias}
              onChange={(buildAlias) => update({ buildAlias })}
              options={branches}
              icon="git-branch"
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Production URL Alias"
            htmlFor="production-alias"
            required
            info="The public hostname assigned to production deployments."
          >
            <DomainInput
              id="production-alias"
              value={draft.urlAlias}
              onChange={(urlAlias) => update({ urlAlias: slugify(urlAlias) })}
              suffix=".nexforge.ai"
              valid={draft.urlAlias.length >= 3}
              placeholder="customer-portal"
            />
          </Field>

          <Field label="Runtime Environment">
            <Select
              ariaLabel="Runtime environment"
              value={draft.runtime}
              onChange={(runtime) => update({ runtime })}
              options={runtimes}
              icon="boxes"
            />
          </Field>
        </div>

        <div className="rounded-lg border border-line bg-elevated/25">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
          >
            <Icon name="settings" className="h-4 w-4 shrink-0 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-medium text-ink">
                Advanced Deployment Settings
              </span>
              <span className="block text-[10.5px] leading-snug text-subtle">
                Environments, regions, resources, scaling, and custom variables.
              </span>
            </span>
            <Icon
              name="chevron-down"
              className={cn(
                "h-4 w-4 shrink-0 text-subtle transition-transform duration-150",
                open && "rotate-180",
              )}
            />
          </button>

          {open ? (
            <div className="grid gap-3 border-t border-line px-3.5 py-3 sm:grid-cols-2">
              <Field label="Primary Region">
                <Select
                  ariaLabel="Primary region"
                  value={draft.advanced.region}
                  onChange={(region) =>
                    update({ advanced: { ...draft.advanced, region } })
                  }
                  options={regions}
                  icon="globe"
                />
              </Field>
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
              <div className="grid grid-cols-2 gap-3">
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
              <Field label="Health Check Path">
                <TextInput
                  value={draft.advanced.healthPath}
                  onChange={(e) =>
                    update({ advanced: { ...draft.advanced, healthPath: e.target.value } })
                  }
                  spellCheck={false}
                />
              </Field>
            </div>
          ) : null}
        </div>
      </div>
    </WizardCard>
  );
}
