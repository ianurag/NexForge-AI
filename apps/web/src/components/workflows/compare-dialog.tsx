"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Dialog } from "./dialog";
import { workflowVersions } from "./data";

export function CompareDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [left, setLeft] = useState(workflowVersions[0]?.id ?? "");
  const [right, setRight] = useState(workflowVersions[1]?.id ?? "");

  useEffect(() => {
    if (!open) return;
    setLeft(workflowVersions[0]?.id ?? "");
    setRight(workflowVersions[1]?.id ?? "");
  }, [open]);

  const a = workflowVersions.find((v) => v.id === left);
  const b = workflowVersions.find((v) => v.id === right);
  const same = left === right;

  const rows: { label: string; av: string; bv: string }[] = [
    { label: "Workflow", av: a?.workflow ?? "—", bv: b?.workflow ?? "—" },
    { label: "Published", av: a?.published ?? "—", bv: b?.published ?? "—" },
    { label: "Author", av: a?.author ?? "—", bv: b?.author ?? "—" },
    { label: "Release notes", av: a?.notes ?? "—", bv: b?.notes ?? "—" },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Compare versions"
      subtitle="Review what changed between two published revisions."
      width={620}
      footer={
        <Button size="md" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        {[
          { value: left, onChange: setLeft, label: "Base version" },
          { value: right, onChange: setRight, label: "Compare with" },
        ].map((field) => (
          <label key={field.label} className="block">
            <span className="mb-1 block text-[10.5px] font-medium text-subtle">
              {field.label}
            </span>
            <div className="relative">
              <select
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                aria-label={field.label}
                className="h-8 w-full appearance-none rounded-lg border border-line bg-elevated/50 px-2.5 pr-7 font-mono text-[11px] text-ink outline-none transition-colors hover:border-line-strong focus:border-brand/60"
              >
                {workflowVersions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.version} — {v.workflow}
                  </option>
                ))}
              </select>
              <Icon
                name="chevron-down"
                className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-subtle"
              />
            </div>
          </label>
        ))}
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-line">
        <div className="grid grid-cols-[110px_1fr_1fr] border-b border-line bg-elevated/40 text-[9.5px] uppercase tracking-wide text-subtle">
          <span className="px-2.5 py-1.5">Field</span>
          <span className="border-l border-line px-2.5 py-1.5 font-mono">
            {a?.version ?? "—"}
          </span>
          <span className="border-l border-line px-2.5 py-1.5 font-mono">
            {b?.version ?? "—"}
          </span>
        </div>
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[110px_1fr_1fr] border-b border-line last:border-b-0 text-[11px]"
          >
            <span className="px-2.5 py-2 text-subtle">{row.label}</span>
            <span className="border-l border-line px-2.5 py-2 text-muted">
              {row.av}
            </span>
            <span className="border-l border-line px-2.5 py-2 text-muted">
              {row.bv}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-lg border border-info/25 bg-info-soft px-2.5 py-2">
        <Icon name="git-pr" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" />
        <p className="text-[10.5px] leading-snug text-muted">
          {same
            ? "These are the same version. Pick a different revision to see changes."
            : a && b && a.workflow !== b.workflow
              ? "These revisions belong to different workflows. Compare versions of the same workflow to evaluate step-level changes."
              : "Same pipeline topology. Differences are limited to release notes, retry policy and test shard settings — no breaking interface changes."}
        </p>
      </div>
    </Dialog>
  );
}
