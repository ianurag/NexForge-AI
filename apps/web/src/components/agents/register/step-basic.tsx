"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Field, Select, TextArea, TextInput, Chip } from "@/components/projects/wizard/fields";
import { RegisterCard, SideNote } from "./register-card";
import {
  agentCategories,
  agentTemplates,
  agentTypes,
  type AgentDraft,
  type AgentTemplate,
} from "./data";

const TEMPLATE_LIMIT = 500;

export function BasicInfoStep({
  draft,
  update,
  errors,
  onTemplate,
}: {
  draft: AgentDraft;
  update: (patch: Partial<AgentDraft>) => void;
  errors: Record<string, string>;
  onTemplate: (template: AgentTemplate) => void;
}) {
  const [tagInput, setTagInput] = useState("");

  function addTag() {
    const value = tagInput.trim();
    if (!value) return;
    if (draft.tags.some((tag) => tag.toLowerCase() === value.toLowerCase())) {
      setTagInput("");
      return;
    }
    if (draft.tags.length >= 6) return;
    update({ tags: [...draft.tags, value] });
    setTagInput("");
  }

  const presets = agentTemplates.filter((template) => !template.custom);
  const featured = presets.slice(0, 6);
  const selected = agentTemplates.find((item) => item.id === draft.templateId);
  const visibleTemplates = [
    ...(featured.some((item) => item.id === selected?.id) || !selected
      ? featured
      : [...featured.slice(0, 5), selected]),
  ];

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <RegisterCard
        icon="bot"
        title="Basic Information"
        subtitle="Define the agent's identity, role and primary purpose."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Agent Name"
            htmlFor="agent-name"
            required
            className="sm:col-span-1"
          >
            <TextInput
              id="agent-name"
              value={draft.name}
              onChange={(event) => update({ name: event.target.value })}
              placeholder="e.g. Frontend Developer Agent"
              invalid={Boolean(errors.name)}
              autoComplete="off"
            />
            {errors.name ? (
              <p className="mt-1 text-[10.5px] text-danger">{errors.name}</p>
            ) : null}
          </Field>

          <Field label="Agent Type" required>
            <Select
              value={draft.type}
              onChange={(value) => update({ type: value })}
              options={agentTypes}
              ariaLabel="Agent type"
            />
          </Field>

          <Field label="Agent Category" required>
            <Select
              value={draft.category}
              onChange={(value) =>
                update({ category: value as AgentDraft["category"] })
              }
              options={agentCategories}
              ariaLabel="Agent category"
            />
          </Field>

          <Field label="Creation Method" required>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "template" as const, label: "Template", icon: "layers" },
                  { id: "scratch" as const, label: "From Scratch", icon: "edit" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => update({ creation: option.id })}
                  aria-pressed={draft.creation === option.id}
                  className={cn(
                    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border text-[12px] font-medium transition-colors",
                    draft.creation === option.id
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-elevated/50 text-muted hover:border-line-strong hover:text-ink",
                  )}
                >
                  <Icon name={option.icon} className="h-3.5 w-3.5" />
                  {option.label}
                </button>
              ))}
            </div>
          </Field>

          <Field
            label="Description / Purpose"
            htmlFor="agent-description"
            required
            className="sm:col-span-2"
          >
            <TextArea
              id="agent-description"
              value={draft.description}
              onChange={(event) =>
                update({ description: event.target.value.slice(0, TEMPLATE_LIMIT) })
              }
              rows={3}
              placeholder="What this agent is responsible for, and what it must not do."
              invalid={Boolean(errors.description)}
            />
            <div className="mt-1 flex items-start justify-between gap-3">
              {errors.description ? (
                <p className="text-[10.5px] text-danger">{errors.description}</p>
              ) : (
                <span className="text-[10.5px] text-subtle">
                  Shown in the agent registry and gate packets.
                </span>
              )}
              <span className="shrink-0 font-mono text-[10px] text-subtle tnum">
                {draft.description.length} / {TEMPLATE_LIMIT}
              </span>
            </div>
          </Field>

          <Field label="Template" required className="sm:col-span-2">
            <Select
              value={draft.templateId}
              onChange={(value) => {
                const template = agentTemplates.find((item) => item.id === value);
                if (template) onTemplate(template);
              }}
              options={agentTemplates.map((template) => ({
                value: template.id,
                label: template.name,
                hint: template.description,
                icon: template.icon,
              }))}
              ariaLabel="Agent template"
            />
          </Field>

          <Field label="Tags (Optional)" className="sm:col-span-2">
            <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-lg border border-line bg-elevated/50 px-2 py-1.5 transition-colors focus-within:border-brand/60">
              {draft.tags.map((tag) => (
                <Chip
                  key={tag}
                  onRemove={() =>
                    update({ tags: draft.tags.filter((item) => item !== tag) })
                  }
                >
                  {tag}
                </Chip>
              ))}
              <input
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    addTag();
                  }
                  if (event.key === "Backspace" && !tagInput && draft.tags.length) {
                    update({ tags: draft.tags.slice(0, -1) });
                  }
                }}
                onBlur={addTag}
                placeholder={draft.tags.length ? "Add tags…" : "Add a tag and press Enter"}
                aria-label="Add agent tags"
                className="min-w-[110px] flex-1 bg-transparent px-1 text-[11.5px] text-ink outline-none placeholder:text-subtle"
              />
            </div>
          </Field>
        </div>

        <div className="mt-4">
          <SideNote title="Registered agents are versioned">
            Every save creates a new agent version. Projects pin a version, so
            editing this agent later never changes a completed gate packet.
          </SideNote>
        </div>
      </RegisterCard>

      <section className="nf-card min-w-0 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
              <Icon name="layers" className="h-[18px] w-[18px]" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold leading-tight tracking-[-0.015em] text-ink">
                Choose a Template
              </h2>
              <p className="mt-0.5 text-[11.5px] text-muted">
                Get started quickly with a pre-configured agent template.
              </p>
            </div>
          </div>
          <Link
            href="/agents/templates"
            className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-brand transition-colors hover:text-brand-strong"
          >
            View All {presets.length} Templates
            <Icon name="arrow-right" className="h-3 w-3" />
          </Link>
        </div>

        <div className="mt-3 grid gap-2 2xl:grid-cols-2">
          {visibleTemplates.map((template) => {
            const selected = draft.templateId === template.id;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => onTemplate(template)}
                aria-pressed={selected}
                className={cn(
                  "group relative rounded-xl border p-3 text-left transition-colors",
                  selected
                    ? "border-brand/60 bg-brand-soft ring-1 ring-brand/30"
                    : "border-line bg-elevated/20 hover:border-line-strong hover:bg-elevated/40",
                )}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                      selected
                        ? "border-brand/40 bg-surface text-brand"
                        : "border-line bg-elevated text-subtle group-hover:text-muted",
                    )}
                  >
                    <Icon name={template.icon} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium text-ink">
                      {template.name}
                    </span>
                    <span className="mt-0.5 block text-[10.5px] leading-snug text-subtle">
                      {template.description}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                      selected
                        ? "border-brand bg-brand text-white"
                        : "border-line-strong bg-surface",
                    )}
                  >
                    {selected ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    ) : null}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
          <div className="flex items-center gap-2">
            <Badge tone="brand">{draft.category}</Badge>
            <span className="text-[10.5px] text-subtle">
              {draft.tools.length} tool{draft.tools.length === 1 ? "" : "s"} ·{" "}
              {draft.knowledge.length} knowledge source
              {draft.knowledge.length === 1 ? "" : "s"}
            </span>
          </div>
          <span className="font-mono text-[9.5px] text-subtle">
            {agentTemplates.find((template) => template.id === draft.templateId)?.model ??
              "custom"}
          </span>
        </div>
      </section>
    </div>
  );
}
