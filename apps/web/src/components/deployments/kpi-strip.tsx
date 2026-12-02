"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { deploymentKpis } from "./data";

const tones = {
  brand: { tile: "border-brand/25 bg-brand-soft text-brand", glow: "bg-brand/12" },
  success: { tile: "border-success/25 bg-success-soft text-success", glow: "bg-success/10" },
  danger: { tile: "border-danger/25 bg-danger-soft text-danger", glow: "bg-danger/10" },
  warn: { tile: "border-warn/25 bg-warn-soft text-warn", glow: "bg-warn/10" },
};

export function DeploymentKpiStrip({
  deployments,
  onDrill,
}: {
  deployments: { status: string }[];
  onDrill: (id: string) => void;
}) {
  const inFlight = deployments.filter(
    (row) => row.status === "in-progress" || row.status === "queued",
  ).length;

  const kpis = deploymentKpis.map((kpi) =>
    kpi.id === "total" && inFlight > 0
      ? { ...kpi, delta: `+40% · ${inFlight} in flight` }
      : kpi,
  );

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {kpis.map((kpi) => {
        const tone = tones[kpi.tone];
        return (
          <button
            key={kpi.id}
            type="button"
            onClick={() => onDrill(kpi.id)}
            className="nf-card group relative flex min-w-0 items-start gap-2.5 overflow-hidden p-3.5 text-left transition-colors hover:border-line-strong"
          >
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute -right-6 -top-10 h-24 w-24 rounded-full blur-2xl",
                tone.glow,
              )}
            />
            <span
              className={cn(
                "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                tone.tile,
              )}
            >
              <Icon name={kpi.icon} className="h-[17px] w-[17px]" strokeWidth={1.7} />
            </span>
            <span className="relative min-w-0 flex-1">
              <span className="block truncate text-[11px] font-medium text-muted">
                {kpi.label}
              </span>
              <span className="mt-1 block text-[21px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
                {kpi.value}
              </span>
              <span className="mt-1.5 block">
                <span
                  className={cn(
                    "flex items-center gap-1 text-[10px] font-medium",
                    kpi.good ? "text-success" : "text-danger",
                  )}
                >
                  <Icon
                    name="arrow-right"
                    className={cn(
                      "h-3 w-3 shrink-0",
                      kpi.trend === "up" ? "-rotate-90" : "rotate-90",
                    )}
                  />
                  <span className="truncate">{kpi.delta}</span>
                </span>
                {kpi.suffix ? (
                  <span className="mt-0.5 block text-[9.5px] text-subtle">
                    {kpi.suffix}
                  </span>
                ) : null}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
