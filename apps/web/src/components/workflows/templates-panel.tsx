"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { PanelHeader } from "@/components/ui/card";
import { workflowTemplates, type Template } from "./data";

export function TemplateTile({
  template,
  onSelect,
  className,
}: {
  template: Template;
  onSelect: (template: Template) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(template)}
      className={cn(
        "group flex flex-col rounded-xl border border-line bg-elevated/25 p-2.5 text-left transition-colors hover:border-brand/40 hover:bg-brand-soft/40",
        className,
      )}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand transition-colors group-hover:border-brand/35">
        <Icon name={template.icon} className="h-4 w-4" strokeWidth={1.7} />
      </span>
      <span className="mt-1.5 flex items-center gap-1.5">
        <span className="truncate text-[12px] font-medium text-ink">{template.name}</span>
        {template.featured ? (
          <Icon name="star" className="h-3 w-3 shrink-0 text-warn" />
        ) : null}
      </span>
      <span className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-subtle">
        {template.description}
      </span>
    </button>
  );
}

export function TemplatesPanel({
  onSelect,
  onViewAll,
}: {
  onSelect: (template: Template) => void;
  onViewAll: () => void;
}) {
  return (
    <section className="nf-card flex flex-col">
      <PanelHeader
        icon="layers"
        title="Workflow Templates"
        subtitle="Start from a proven pipeline"
        action={
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-brand transition-colors hover:text-brand-strong"
          >
            View all
            <Icon name="chevron-right" className="h-3 w-3" />
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-2 border-t border-line px-5 py-3">
        {workflowTemplates.slice(0, 4).map((template) => (
          <TemplateTile key={template.id} template={template} onSelect={onSelect} />
        ))}
      </div>

      <div className="mt-auto flex items-center gap-2 rounded-b-xl2 border-t border-line bg-elevated/20 px-5 py-2.5">
        <Icon name="sparkles" className="h-3.5 w-3.5 shrink-0 text-accent" />
        <p className="text-[10.5px] leading-snug text-subtle">
          <span className="text-muted">Custom workflow?</span> Compose agents, gates and
          triggers in the builder.
        </p>
      </div>
    </section>
  );
}
