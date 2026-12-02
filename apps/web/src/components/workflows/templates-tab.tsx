"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import {
  templateCategories,
  workflowTemplates,
  type Template,
  type TemplateCategory,
} from "./data";

export function TemplatesTab({ onSelect }: { onSelect: (template: Template) => void }) {
  const [category, setCategory] = useState<TemplateCategory>("All");

  const visible =
    category === "All"
      ? workflowTemplates
      : workflowTemplates.filter((t) => t.category === category);

  return (
    <div className="space-y-3">
      <div className="nf-card p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[13px] font-semibold text-ink">Template Library</h2>
            <p className="mt-0.5 text-[11px] text-muted">
              Proven multi-agent pipelines you can start in one click.
            </p>
          </div>
          <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto">
            {templateCategories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-colors",
                  category === c
                    ? "border-brand/40 bg-brand-soft text-brand"
                    : "border-line bg-elevated/40 text-subtle hover:text-ink",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((template) => (
          <div
            key={template.id}
            className="nf-card group flex flex-col p-4 transition-colors hover:border-brand/35"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
                <Icon name={template.icon} className="h-[17px] w-[17px]" strokeWidth={1.7} />
              </span>
              {template.featured ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-warn/25 bg-warn-soft px-1.5 py-0.5 text-[9px] font-medium text-warn">
                  <Icon name="star" className="h-2.5 w-2.5" />
                  Featured
                </span>
              ) : null}
            </div>

            <p className="mt-3 text-[12.5px] font-medium text-ink">{template.name}</p>
            <p className="mt-0.5 flex-1 text-[11px] leading-snug text-muted">
              {template.description}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
              <span className="rounded-md border border-line bg-elevated/60 px-1.5 py-0.5 text-[9.5px] text-subtle">
                {template.category}
              </span>
              <button
                type="button"
                onClick={() => onSelect(template)}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-brand/25 bg-brand-soft px-2 text-[10.5px] font-medium text-brand transition-colors hover:bg-brand/15"
              >
                Use template
                <Icon name="arrow-right" className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="nf-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
            <Icon name="sparkles" className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[12px] font-medium text-ink">Need something bespoke?</p>
            <p className="text-[10.5px] text-subtle">
              Compose agents, skills, gates and triggers in the visual builder.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelect(workflowTemplates[5])}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-elevated px-3 text-[11.5px] font-medium text-ink transition-colors hover:bg-overlay"
        >
          <Icon name="plus" className="h-3.5 w-3.5" />
          Start from blank
        </button>
      </div>
    </div>
  );
}
