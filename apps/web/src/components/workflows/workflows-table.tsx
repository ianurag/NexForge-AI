"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { WorkflowStatusPill } from "./status-pill";
import type { Workflow } from "./data";

type MenuState = { id: string; left: number; top: number };

export function WorkflowsTable({
  workflows,
  view,
  compact = false,
  onRun,
  onEdit,
  onDuplicate,
  onExport,
  onDelete,
}: {
  workflows: Workflow[];
  view: "list" | "grid";
  compact?: boolean;
  onRun: (workflow: Workflow) => void;
  onEdit: (workflow: Workflow) => void;
  onDuplicate: (workflow: Workflow) => void;
  onExport: (workflow: Workflow) => void;
  onDelete: (workflow: Workflow) => void;
}) {
  const [menu, setMenu] = useState<MenuState | null>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  function openMenu(e: React.MouseEvent<HTMLButtonElement>, workflow: Workflow) {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const width = 176;
    const height = 160;
    const left = Math.min(
      window.innerWidth - width - 8,
      Math.max(8, rect.right - width),
    );
    const top =
      rect.bottom + height + 8 > window.innerHeight
        ? Math.max(8, rect.top - height - 8)
        : rect.bottom + 6;
    setMenu({ id: workflow.id, left, top });
  }

  const menuWorkflow = menu ? workflows.find((w) => w.id === menu.id) : null;

  if (workflows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 border-t border-line px-5 py-12 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-elevated text-subtle">
          <Icon name="search" className="h-4 w-4" />
        </span>
        <p className="text-[12.5px] font-medium text-ink">No workflows match those filters</p>
        <p className="max-w-[280px] text-[11px] text-muted">
          Try a different search term or status, or create a new workflow from a template.
        </p>
      </div>
    );
  }

  if (view === "grid") {
    return (
      <>
        <div className="grid gap-2 border-t border-line p-3 sm:grid-cols-2 xl:grid-cols-3">
          {workflows.map((workflow) => (
            <div
              key={workflow.id}
              className="flex flex-col rounded-xl border border-line bg-elevated/20 p-3.5 transition-colors hover:border-line-strong hover:bg-elevated/40"
            >
              <div className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
                  <Icon name={workflow.icon} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-ink">
                    {workflow.name}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-subtle">
                    {workflow.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => openMenu(e, workflow)}
                  aria-label={`More actions for ${workflow.name}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-subtle transition-colors hover:bg-overlay hover:text-ink"
                >
                  <Icon name="ellipsis" className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <WorkflowStatusPill status={workflow.status} />
                <span className="rounded-md border border-line bg-surface/60 px-1.5 py-0.5 text-[9.5px] text-muted">
                  {workflow.type}
                </span>
                <span className="font-mono text-[9.5px] text-subtle">{workflow.version}</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-2.5 text-[10.5px]">
                <div>
                  <p className="text-subtle">Last run</p>
                  <p className="mt-0.5 truncate text-muted">{workflow.lastRun}</p>
                </div>
                <div>
                  <p className="text-subtle">Success rate</p>
                  <p className="mt-0.5 font-mono text-muted tnum">
                    {workflow.successRate === null ? "—" : `${workflow.successRate}%`}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                {workflow.status === "draft" ? (
                  <button
                    type="button"
                    onClick={() => onEdit(workflow)}
                    className="inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md border border-line bg-elevated text-[11px] font-medium text-ink transition-colors hover:border-line-strong hover:bg-overlay"
                  >
                    <Icon name="edit" className="h-3.5 w-3.5" />
                    Edit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRun(workflow)}
                    className="inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md border border-brand/25 bg-brand-soft text-[11px] font-medium text-brand transition-colors hover:bg-brand/15"
                  >
                    <Icon name="play" className="h-3.5 w-3.5" />
                    Run
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {menu && menuWorkflow ? (
          <ActionMenu
            workflow={menuWorkflow}
            left={menu.left}
            top={menu.top}
            onEdit={onEdit}
            onDuplicate={onDuplicate}
            onExport={onExport}
            onDelete={onDelete}
            onClose={() => setMenu(null)}
          />
        ) : null}
      </>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table
          className={cn(
            "w-full border-collapse text-left",
            compact ? "min-w-[660px]" : "min-w-[760px]",
          )}
        >
          <thead>
            <tr className="border-y border-line text-[10.5px] font-medium text-subtle">
              <th className="px-5 py-2">Workflow Name</th>
              <th className="px-3 py-2">Type</th>
              {compact ? null : <th className="px-3 py-2">Version</th>}
              <th
                className={cn(
                  "whitespace-nowrap py-2",
                  compact ? "px-2" : "px-3",
                )}
              >
                Last Run
              </th>
              <th className="px-3 py-2">Status</th>
              <th className="whitespace-nowrap px-3 py-2">Success Rate</th>
              <th
                className={cn(
                  "py-2 text-right",
                  compact ? "px-3" : "px-5",
                )}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {workflows.map((workflow) => (
              <tr
                key={workflow.id}
                className="group transition-colors hover:bg-elevated/25"
              >
                <td
                  className={cn(
                    "px-5 py-2.5",
                    compact ? "max-w-[240px]" : "max-w-[320px]",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
                      <Icon name={workflow.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-ink">
                        {workflow.name}
                      </p>
                      <p className="truncate text-[10.5px] text-subtle">
                        {workflow.description}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[11.5px] text-muted">
                  {workflow.type}
                </td>
                {compact ? null : (
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[10.5px] text-muted">
                    {workflow.version}
                  </td>
                )}
                <td
                  className={cn(
                    "whitespace-nowrap py-2.5 text-[11.5px] text-muted",
                    compact ? "px-2" : "px-3",
                  )}
                >
                  {workflow.lastRun}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5">
                  <WorkflowStatusPill status={workflow.status} />
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-muted tnum">
                  {workflow.successRate === null ? "—" : `${workflow.successRate}%`}
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap py-2.5",
                    compact ? "px-3" : "px-5",
                  )}
                >
                  <div className="flex items-center justify-end gap-0.5">
                    {workflow.status === "draft" ? (
                      <button
                        type="button"
                        onClick={() => onEdit(workflow)}
                        aria-label={`Edit ${workflow.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-overlay hover:text-ink"
                      >
                        <Icon name="edit" className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRun(workflow)}
                        aria-label={`Run ${workflow.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-brand transition-colors hover:bg-brand-soft"
                      >
                        <Icon name="play" className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => openMenu(e, workflow)}
                      aria-label={`More actions for ${workflow.name}`}
                      aria-haspopup="menu"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-subtle transition-colors hover:bg-overlay hover:text-ink"
                    >
                      <Icon name="ellipsis" className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {menu && menuWorkflow ? (
        <ActionMenu
          workflow={menuWorkflow}
          left={menu.left}
          top={menu.top}
          onEdit={onEdit}
          onDuplicate={onDuplicate}
          onExport={onExport}
          onDelete={onDelete}
          onClose={() => setMenu(null)}
        />
      ) : null}
    </>
  );
}

function ActionMenu({
  workflow,
  left,
  top,
  onEdit,
  onDuplicate,
  onExport,
  onDelete,
  onClose,
}: {
  workflow: Workflow;
  left: number;
  top: number;
  onEdit: (workflow: Workflow) => void;
  onDuplicate: (workflow: Workflow) => void;
  onExport: (workflow: Workflow) => void;
  onDelete: (workflow: Workflow) => void;
  onClose: () => void;
}) {
  const items = [
    { label: "Edit workflow", icon: "edit", action: onEdit },
    { label: "Duplicate", icon: "copy", action: onDuplicate },
    { label: "Export JSON", icon: "save", action: onExport },
  ];

  return (
    <div
      role="menu"
      aria-label={`Actions for ${workflow.name}`}
      className={cn(
        "fixed z-50 w-44 rounded-lg border border-line-strong bg-overlay p-1 shadow-pop",
      )}
      style={{ left, top }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          onClick={() => {
            item.action(workflow);
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-muted transition-colors hover:bg-elevated hover:text-ink"
        >
          <Icon name={item.icon} className="h-3.5 w-3.5 text-subtle" />
          {item.label}
        </button>
      ))}
      <div className="my-1 h-px bg-line" />
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onDelete(workflow);
          onClose();
        }}
        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-danger transition-colors hover:bg-danger-soft"
      >
        <Icon name="trash" className="h-3.5 w-3.5" />
        Delete workflow
      </button>
    </div>
  );
}
