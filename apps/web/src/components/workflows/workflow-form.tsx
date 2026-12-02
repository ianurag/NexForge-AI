"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Dialog } from "./dialog";
import {
  projectOptions,
  workflowTemplates,
  type Template,
  type Workflow,
} from "./data";

export type WorkflowDraft = {
  name: string;
  description: string;
  project: string;
  template: string;
  icon: string;
};

const initial = (templateId?: string): WorkflowDraft => {
  const template =
    workflowTemplates.find((t) => t.id === templateId) ?? workflowTemplates[0];
  return {
    name: template.featured ? template.name : template.name,
    description: template.description,
    project: projectOptions[0].value,
    template: template.id,
    icon: template.icon,
  };
};

export function WorkflowForm({
  open,
  mode,
  workflow,
  templateId,
  onClose,
  onSubmit,
}: {
  open: boolean;
  mode: "create" | "edit";
  workflow?: Workflow | null;
  templateId?: string;
  onClose: () => void;
  onSubmit: (draft: WorkflowDraft) => void;
}) {
  const [draft, setDraft] = useState<WorkflowDraft>(initial(templateId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && workflow) {
      setDraft({
        name: workflow.name,
        description: workflow.description,
        project: projectOptions[0].value,
        template: "",
        icon: workflow.icon,
      });
    } else {
      setDraft(initial(templateId));
    }
    setError(null);
  }, [open, mode, workflow, templateId]);

  const templates: Template[] = workflowTemplates.filter((t) => t.id !== "tpl-custom");

  function submit() {
    const name = draft.name.trim();
    if (!name) {
      setError("Give the workflow a name.");
      return;
    }
    if (name.length < 4) {
      setError("Use at least 4 characters for the name.");
      return;
    }
    onSubmit({ ...draft, name, description: draft.description.trim() });
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={mode === "create" ? "New Workflow" : "Edit Workflow"}
      subtitle={
        mode === "create"
          ? "Pick a template and scope it to a project. You can configure agents after creation."
          : "Update the workflow's identity. Publishing still requires a gate review."
      }
      footer={
        <>
          <Button size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="md" onClick={submit}>
            <Icon name={mode === "create" ? "plus" : "save"} className="h-3.5 w-3.5" />
            {mode === "create" ? "Create workflow" : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <label className="block">
          <span className="mb-1.5 block text-[11.5px] font-medium text-muted">
            Workflow name
          </span>
          <div
            className={cn(
              "flex h-9 items-center rounded-lg border bg-elevated/50 px-2.5 transition-colors focus-within:bg-elevated",
              error ? "border-danger/50" : "border-line focus-within:border-brand/60",
            )}
          >
            <input
              value={draft.name}
              onChange={(e) => {
                setDraft((d) => ({ ...d, name: e.target.value }));
                setError(null);
              }}
              aria-label="Workflow name"
              placeholder="e.g. Payments release pipeline"
              className="min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-subtle"
            />
          </div>
          {error ? <span className="mt-1 block text-[10.5px] text-danger">{error}</span> : null}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11.5px] font-medium text-muted">
            Description
          </span>
          <textarea
            value={draft.description}
            onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
            aria-label="Workflow description"
            rows={2}
            placeholder="What does this pipeline do?"
            className="w-full resize-none rounded-lg border border-line bg-elevated/50 px-2.5 py-2 text-[12px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60 focus:bg-elevated"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11.5px] font-medium text-muted">Project</span>
          <div className="relative">
            <select
              value={draft.project}
              onChange={(e) => setDraft((d) => ({ ...d, project: e.target.value }))}
              aria-label="Project"
              className="h-9 w-full appearance-none rounded-lg border border-line bg-elevated/50 pl-2.5 pr-8 text-[12px] text-ink outline-none transition-colors hover:border-line-strong focus:border-brand/60"
            >
              {projectOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <Icon
              name="chevron-down"
              className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-subtle"
            />
          </div>
        </label>

        {mode === "create" ? (
          <div>
            <span className="mb-1.5 block text-[11.5px] font-medium text-muted">
              Template
            </span>
            <div className="grid grid-cols-2 gap-2">
              {templates.map((template) => {
                const selected = draft.template === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        template: template.id,
                        icon: template.icon,
                        description: d.description || template.description,
                      }))
                    }
                    aria-pressed={selected}
                    className={cn(
                      "flex items-start gap-2 rounded-lg border p-2 text-left transition-colors",
                      selected
                        ? "border-brand/50 bg-brand-soft"
                        : "border-line bg-elevated/30 hover:border-line-strong hover:bg-elevated/60",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border",
                        selected
                          ? "border-brand/30 bg-brand/15 text-brand"
                          : "border-line bg-elevated text-subtle",
                      )}
                    >
                      <Icon name={template.icon} className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-medium text-ink">
                        {template.name}
                      </span>
                      <span className="mt-0.5 block line-clamp-1 text-[9.5px] text-subtle">
                        {template.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
