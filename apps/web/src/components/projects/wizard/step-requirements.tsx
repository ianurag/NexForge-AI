"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { WizardCard } from "./wizard-card";
import { Toggle } from "./fields";
import { formatBytes, type Draft } from "./draft";

export function StepRequirements({
  draft,
  update,
}: {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  function attach(file: File | undefined) {
    if (!file) return;
    update({ brd: { name: file.name, size: file.size } });
  }

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <WizardCard
          icon="file-text"
          title="Business Requirements Document"
          subtitle="Drop in the source BRD. NexForge preserves clause-level anchors for audit."
        >
          <input
            ref={input}
            type="file"
            accept=".pdf,.doc,.docx,.md,.txt"
            className="sr-only"
            onChange={(e) => {
              attach(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          {draft.brd ? (
            <div className="flex items-center gap-3 rounded-lg border border-line bg-elevated/30 p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
                <Icon name="file-text" className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[12.5px] font-medium text-ink">
                  {draft.brd.name}
                </p>
                <p className="mt-0.5 text-[10.5px] text-subtle">
                  {formatBytes(draft.brd.size)} · Ready for intake
                </p>
              </div>
              <button
                type="button"
                onClick={() => input.current?.click()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-elevated px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:text-ink"
              >
                <Icon name="upload" className="h-3.5 w-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={() => update({ brd: null })}
                aria-label="Remove document"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-danger/30 bg-danger-soft text-danger transition-colors hover:bg-danger/15"
              >
                <Icon name="trash" className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                attach(e.dataTransfer.files?.[0]);
              }}
              className={cn(
                "flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition-colors",
                dragging
                  ? "border-brand/60 bg-brand-soft"
                  : "border-line-strong bg-elevated/20 hover:border-brand/40 hover:bg-elevated/40",
              )}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-elevated text-brand">
                <Icon name="upload" className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[12.5px] font-medium text-ink">
                Drop your BRD here, or{" "}
                <span className="text-brand underline decoration-brand/40 underline-offset-2">
                  browse files
                </span>
              </span>
              <span className="text-[10.5px] text-subtle">
                PDF, DOCX, MD or TXT · up to 25 MB
              </span>
            </button>
          )}

          <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-snug text-subtle">
            <Icon name="info" className="mt-px h-3 w-3 shrink-0" />
            You can start without a document and attach it later from the project
            workspace. Requirement mapping stays locked until a BRD exists.
          </p>
        </WizardCard>

        <WizardCard
          icon="list-checks"
          title="Intake Options"
          subtitle="How the analysis supervisor should process the document."
        >
          <div className="space-y-3.5">
            <Toggle
              checked={draft.intake.anchors}
              onChange={(anchors) => update({ intake: { ...draft.intake, anchors } })}
              label="Preserve source anchors"
              hint="Keeps a reference from every requirement back to its clause."
            />
            <div className="h-px bg-line" />
            <Toggle
              checked={draft.intake.srs}
              onChange={(srs) => update({ intake: { ...draft.intake, srs } })}
              label="Draft SRS and RTM after G1"
              hint="Generate the specification and traceability matrix automatically."
            />
            <div className="h-px bg-line" />
            <Toggle
              checked={draft.intake.acceptance}
              onChange={(acceptance) =>
                update({ intake: { ...draft.intake, acceptance } })
              }
              label="Extract acceptance criteria"
              hint="Each requirement gets executable test criteria where possible."
            />
          </div>
        </WizardCard>
      </div>

      <div className="space-y-3">
        <WizardCard
          icon="sparkles"
          title="What Intake Produces"
          subtitle="Generated before the first build task is queued."
        >
          <ol className="space-y-3">
            {[
              ["SRS draft", "Structured functional and non-functional requirements.", "file-text"],
              ["Traceability matrix", "Clause → requirement → task → test coverage.", "network"],
              ["Ambiguity report", "Open questions routed to the business owner.", "help"],
              ["G1 packet", "Frozen baseline for approval.", "shield-check"],
            ].map(([title, body, icon], i) => (
              <li key={title} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-elevated text-[10px] font-semibold text-subtle">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
                    <Icon name={icon} className="h-3.5 w-3.5 text-brand" />
                    {title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-4 rounded-lg border border-warn/25 bg-warn-soft px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-warn">
              <Icon name="shield" className="h-3.5 w-3.5" />
              G1 approval required
            </p>
            <p className="mt-1 text-[10.5px] leading-snug text-muted">
              No build task can start until the business owner freezes the
              requirements baseline.
            </p>
          </div>
        </WizardCard>
      </div>
    </div>
  );
}
