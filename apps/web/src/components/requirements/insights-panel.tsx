"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Donut } from "@/components/ui/donut";
import type { RequirementType } from "./data";

export function InsightsPanel({
  totals,
  coverage,
  extracting,
  onFilterType,
  onExtract,
  onTraceability,
  onGenerateSrs,
}: {
  totals: {
    total: number;
    functional: number;
    nonFunctional: number;
    constraints: number;
    approved: number;
    inReview: number;
    open: number;
    conflicts: number;
  };
  coverage: number;
  extracting: boolean;
  onFilterType: (type: RequirementType | "all") => void;
  onExtract: () => void;
  onTraceability: () => void;
  onGenerateSrs: () => void;
}) {
  const cards = [
    {
      label: "Total",
      value: totals.total,
      type: "all" as const,
      className: "text-ink",
    },
    {
      label: "Functional",
      value: totals.functional,
      type: "Functional" as const,
      className: "text-brand",
    },
    {
      label: "Non-Functional",
      value: totals.nonFunctional,
      type: "Non-Functional" as const,
      className: "text-accent",
    },
    {
      label: "Constraints",
      value: totals.constraints,
      type: "Constraint" as const,
      className: "text-warn",
    },
  ];

  const legend = [
    { key: "approved", label: "Approved", dot: "bg-success", value: totals.approved },
    { key: "inReview", label: "In Review", dot: "bg-warn", value: totals.inReview },
    {
      key: "open",
      label: "Open",
      dot: "bg-info",
      value: totals.inReview + totals.open,
    },
    {
      key: "conflicts",
      label: "With Conflicts",
      dot: "bg-danger",
      value: totals.conflicts,
    },
  ];

  return (
    <aside className="nf-card flex min-w-0 flex-col xl:sticky xl:top-5">
      <div className="border-b border-line px-4 pb-2.5 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-ink">
            Requirements Insights
          </h2>
          <span className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[9px] text-subtle">
            v2.0
          </span>
        </div>
        <p className="mt-0.5 text-[10.5px] text-subtle">
          Live from the current baseline
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 px-4 py-3 sm:grid-cols-4 min-[1480px]:grid-cols-2">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onFilterType(card.type)}
            className="rounded-lg border border-line bg-elevated/40 px-2.5 py-2 text-left transition-colors hover:border-line-strong hover:bg-elevated"
            aria-label={`Show ${card.label.toLowerCase()} requirements`}
          >
            <span
              className={cn(
                "block text-[20px] font-semibold leading-none tracking-[-0.03em] tnum",
                card.className,
              )}
            >
              {card.value}
            </span>
            <span className="mt-1 block truncate text-[10px] font-medium text-muted">
              {card.label}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 border-t border-line sm:grid-cols-2 min-[1480px]:grid-cols-1">
        <div className="px-4 py-3.5 sm:border-r sm:border-line min-[1480px]:border-r-0">
          <div className="flex items-center justify-between">
            <h3 className="text-[11.5px] font-medium text-muted">Coverage</h3>
            <span className="text-[9.5px] text-subtle">G1 baseline</span>
          </div>
          <div className="mt-1 flex justify-center">
            <Donut
              value={coverage}
              size={116}
              thickness={9}
              label={`${coverage}% coverage`}
            >
              <span className="text-[22px] font-semibold leading-none tracking-[-0.04em] text-ink tnum">
                {coverage}%
              </span>
              <span className="mt-1 text-[9px] uppercase tracking-[0.1em] text-subtle">
                Coverage
              </span>
            </Donut>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {legend.map((item) => (
              <div key={item.key} className="flex items-center gap-1.5">
                <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", item.dot)} />
                <span className="text-[10.5px] text-muted tnum">{item.value}</span>
                <span className="truncate text-[10px] text-subtle">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-line px-4 py-3 sm:border-t-0 min-[1480px]:border-t">
          <h3 className="nf-eyebrow">Quick Actions</h3>
          <div className="mt-2 space-y-1.5">
            <QuickAction
              icon={extracting ? "loader" : "sparkles"}
              label={extracting ? "Extracting…" : "Extract Requirements"}
              detail={
                extracting ? "Reading source artifacts" : "Find new statements in sources"
              }
              tone="brand"
              onClick={onExtract}
              disabled={extracting}
              spinning={extracting}
            />
            <QuickAction
              icon="network"
              label="View Traceability Matrix"
              detail="Map to design, build and tests"
              onClick={onTraceability}
            />
            <QuickAction
              icon="file-text"
              label="Generate SRS"
              detail="Draft from the approved baseline"
              onClick={onGenerateSrs}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}

function QuickAction({
  icon,
  label,
  detail,
  tone = "neutral",
  onClick,
  disabled,
  spinning,
}: {
  icon: string;
  label: string;
  detail: string;
  tone?: "neutral" | "brand";
  onClick: () => void;
  disabled?: boolean;
  spinning?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors disabled:pointer-events-none disabled:opacity-70",
        tone === "brand"
          ? "border-brand/25 bg-brand-soft hover:bg-brand/15"
          : "border-line bg-elevated/30 hover:border-line-strong hover:bg-elevated",
      )}
    >
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border",
          tone === "brand"
            ? "border-brand/25 bg-surface text-brand"
            : "border-line bg-surface text-subtle",
        )}
      >
        <Icon name={icon} className={cn("h-3.5 w-3.5", spinning && "animate-spin")} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11px] font-medium text-ink">{label}</span>
        <span className="block truncate text-[9.5px] text-subtle">{detail}</span>
      </span>
      <Icon name="chevron-right" className="h-3 w-3 shrink-0 text-subtle" />
    </button>
  );
}
