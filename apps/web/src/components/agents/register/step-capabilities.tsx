"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RegisterCard, SideNote } from "./register-card";
import {
  agentTools,
  knowledgeSources,
  type AgentDraft,
} from "./data";

export function CapabilitiesStep({
  draft,
  update,
  onToast,
}: {
  draft: AgentDraft;
  update: (patch: Partial<AgentDraft>) => void;
  onToast: (message: string, detail?: string) => void;
}) {
  const [browsing, setBrowsing] = useState(false);
  const [customTool, setCustomTool] = useState("");
  const [sourceToAdd, setSourceToAdd] = useState(
    knowledgeSources.find((source) => !draft.knowledge.includes(source.id))?.id ?? "",
  );

  function toggleTool(id: string) {
    const enabled = draft.tools.includes(id);
    update({
      tools: enabled
        ? draft.tools.filter((tool) => tool !== id)
        : [...draft.tools, id],
    });
  }

  function toggleKnowledge(id: string) {
    const enabled = draft.knowledge.includes(id);
    update({
      knowledge: enabled
        ? draft.knowledge.filter((source) => source !== id)
        : [...draft.knowledge, id],
    });
  }

  const availableSources = knowledgeSources.filter(
    (source) => !draft.knowledge.includes(source.id),
  );
  const extraTools = draft.tools.filter(
    (tool) => !agentTools.some((candidate) => candidate.id === tool),
  );

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <RegisterCard
          icon="wrench"
          title="Tools & integrations"
          subtitle="Give the agent access to tools, systems and actions."
          action={
            <Button size="sm" onClick={() => setBrowsing((value) => !value)}>
              <Icon name="plus" className="h-3.5 w-3.5" />
              Add tool
            </Button>
          }
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {agentTools.slice(0, 4).map((tool) => {
              const enabled = draft.tools.includes(tool.id);
              return (
                <div
                  key={tool.id}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors",
                    enabled
                      ? "border-line-strong bg-elevated/50"
                      : "border-line bg-elevated/20",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
                      enabled
                        ? "border-brand/25 bg-brand-soft text-brand"
                        : "border-line bg-surface text-subtle",
                    )}
                  >
                    <Icon name={tool.icon} className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-ink">
                      {tool.name}
                    </p>
                    <p className="truncate text-[9.5px] text-subtle">
                      {tool.description}
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={enabled}
                    label={`${enabled ? "Disable" : "Enable"} ${tool.name}`}
                    onChange={() => toggleTool(tool.id)}
                  />
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => setBrowsing((value) => !value)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-line-strong px-2.5 py-2 text-[11.5px] font-medium text-muted transition-colors hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Browse integrations
            </button>
          </div>

          {browsing ? (
            <div className="mt-3 rounded-lg border border-line bg-elevated/30 p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                  Integration catalogue
                </p>
                <span className="text-[9.5px] text-subtle">
                  {agentTools.length} available
                </span>
              </div>
              <div className="mt-1.5 grid gap-1 sm:grid-cols-2">
                {agentTools.map((tool) => {
                  const enabled = draft.tools.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => toggleTool(tool.id)}
                      className="flex items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-overlay"
                    >
                      <Icon
                        name={enabled ? "check-circle" : "plus"}
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          enabled ? "text-success" : "text-subtle",
                        )}
                      />
                      <span className="min-w-0 flex-1 truncate text-[10.5px] text-muted">
                        {tool.name}
                      </span>
                      <span className="font-mono text-[8.5px] text-subtle">
                        {tool.scope}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center gap-1.5 border-t border-line pt-2">
                <input
                  value={customTool}
                  onChange={(event) => setCustomTool(event.target.value)}
                  placeholder="Custom MCP tool name…"
                  aria-label="Custom tool name"
                  className="h-7 min-w-0 flex-1 rounded-md border border-line bg-surface px-2 text-[10.5px] text-ink outline-none placeholder:text-subtle focus:border-brand/60"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    const value = customTool.trim();
                    if (!value) return;
                    if (!draft.tools.includes(value)) {
                      update({ tools: [...draft.tools, value] });
                    }
                    setCustomTool("");
                    onToast("Tool attached", `${value} will run through the MCP bridge.`);
                  }}
                >
                  Attach
                </Button>
              </div>
            </div>
          ) : null}

          {extraTools.length ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {extraTools.map((tool) => (
                <span
                  key={tool}
                  className="inline-flex items-center gap-1 rounded-md border border-brand/25 bg-brand-soft px-1.5 py-0.5 font-mono text-[9.5px] text-brand"
                >
                  {tool}
                  <button
                    type="button"
                    onClick={() => toggleTool(tool)}
                    aria-label={`Remove ${tool}`}
                    className="text-brand/70 hover:text-brand"
                  >
                    <Icon name="x" className="h-2.5 w-2.5" />
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </RegisterCard>

        <RegisterCard
          icon="database"
          title="Knowledge"
          subtitle="Connect data sources to ground the agent's responses."
        >
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <select
              value={sourceToAdd}
              onChange={(event) => setSourceToAdd(event.target.value)}
              aria-label="Knowledge source to add"
              className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-elevated/60 px-2 text-[11px] text-muted outline-none focus:border-brand/60"
            >
              <option value="">Choose a source…</option>
              {availableSources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              disabled={!sourceToAdd}
              onClick={() => {
                if (!sourceToAdd) return;
                toggleKnowledge(sourceToAdd);
                onToast("Knowledge source added", sourceToAdd);
                setSourceToAdd("");
              }}
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Add source
            </Button>
          </div>
          <ul className="divide-y divide-line rounded-lg border border-line">
            {knowledgeSources.map((source) => {
              const enabled = draft.knowledge.includes(source.id);
              return (
                <li
                  key={source.id}
                  className="flex items-center gap-2.5 px-2.5 py-2 first:rounded-t-lg last:rounded-b-lg"
                >
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => toggleKnowledge(source.id)}
                    aria-label={`Use ${source.name}`}
                    className="h-3.5 w-3.5 accent-brand"
                  />
                  <Icon name={source.icon} className="h-3.5 w-3.5 shrink-0 text-subtle" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium text-ink">
                      {source.name}
                    </p>
                    <p className="truncate text-[9.5px] text-subtle">
                      {source.detail} · {source.size}
                    </p>
                  </div>
                  {enabled ? (
                    <Badge
                      tone="success"
                      dot
                      className="shrink-0 px-1.5 py-[2px] text-[9px]"
                    >
                      Indexed
                    </Badge>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleKnowledge(source.id)}
                      aria-label={`Configure ${source.name}`}
                      className="shrink-0 text-[10px] font-medium text-brand transition-colors hover:text-brand-strong"
                    >
                      Configure
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-1.5 text-[9.5px] text-subtle">
            Indexing runs hourly. Re-index a source manually from its connector
            settings.
          </p>
        </RegisterCard>
      </div>

      <div className="space-y-3">
        <RegisterCard
          icon="brain"
          title="Memory"
          subtitle="How much context the agent keeps between tasks."
          tone="accent"
        >
          <fieldset className="space-y-1.5">
            <legend className="sr-only">Memory scope</legend>
            {[
              {
                id: "none",
                label: "No memory",
                detail: "Every invocation starts from a clean context window.",
                icon: "x",
              },
              {
                id: "session",
                label: "Session memory",
                detail: "Context retained for the duration of one execution.",
                icon: "clock",
              },
              {
                id: "project",
                label: "Project memory",
                detail: "Shared with other agents working on this project.",
                icon: "folder",
              },
            ].map((option) => {
              const active = draft.memory === option.id;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 transition-colors",
                    active
                      ? "border-brand/50 bg-brand-soft"
                      : "border-line hover:border-line-strong hover:bg-elevated/40",
                  )}
                >
                  <input
                    type="radio"
                    name="agent-memory"
                    checked={active}
                    onChange={() => update({ memory: option.id })}
                    className="mt-0.5 h-3.5 w-3.5 accent-brand"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink">
                      <Icon name={option.icon} className="h-3 w-3 text-subtle" />
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-snug text-subtle">
                      {option.detail}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div className="mt-2.5">
            <label className="block">
              <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
                Retention
              </span>
              <select
                value={draft.memoryRetention}
                onChange={(event) => update({ memoryRetention: event.target.value })}
                aria-label="Memory retention"
                className="h-8 w-full rounded-lg border border-line bg-elevated/50 px-2 text-[11.5px] text-ink outline-none focus:border-brand/60"
              >
                <option value="session">Session only</option>
                <option value="7d">7 days</option>
                <option value="30d">30 days</option>
                <option value="90d">90 days</option>
              </select>
            </label>
          </div>
        </RegisterCard>

        <SideNote icon="info" title="Tool permissions are sandboxed">
          Write tools run inside an ephemeral container scoped to this project. A
          tool call that needs production credentials stops at the approval gate.
        </SideNote>

        <SideNote icon="alert-triangle" title="Least privilege" tone="warn">
          You have enabled {draft.tools.length} tool
          {draft.tools.length === 1 ? "" : "s"}, including{" "}
          {draft.tools.filter((tool) =>
            agentTools.find((candidate) => candidate.id === tool)?.write,
          ).length}{" "}
          with write access. Attach only what the role needs.
        </SideNote>
      </div>
    </div>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative h-[18px] w-[32px] shrink-0 rounded-full border transition-colors",
        checked
          ? "border-brand/60 bg-brand"
          : "border-line-strong bg-elevated hover:bg-overlay",
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white shadow-sm transition-[left] duration-150",
          checked ? "left-[15px]" : "left-[2px]",
        )}
      />
    </button>
  );
}
