import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Sparkline } from "@/components/ui/sparkline";
import type { KpiTone, WorkflowKpi } from "./data";

const tones: Record<
  KpiTone,
  { tile: string; glow: string; spark: "brand" | "success" | "violet" | "warn" | "accent" }
> = {
  brand: {
    tile: "border-brand/25 bg-brand-soft text-brand",
    glow: "bg-brand/12",
    spark: "brand",
  },
  success: {
    tile: "border-success/25 bg-success-soft text-success",
    glow: "bg-success/10",
    spark: "success",
  },
  violet: {
    tile: "border-chart-3/25 bg-chart-3/10 text-chart-3",
    glow: "bg-chart-3/10",
    spark: "violet",
  },
  warn: {
    tile: "border-warn/25 bg-warn-soft text-warn",
    glow: "bg-warn/10",
    spark: "warn",
  },
  accent: {
    tile: "border-accent/25 bg-accent/10 text-accent",
    glow: "bg-accent/10",
    spark: "accent",
  },
};

export function KpiStrip({ kpis }: { kpis: WorkflowKpi[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {kpis.map((kpi) => {
        const tone = tones[kpi.tone];
        return (
          <div key={kpi.id} className="nf-card relative overflow-hidden p-3.5">
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute -right-8 -top-12 h-32 w-32 rounded-full blur-2xl",
                tone.glow,
              )}
            />
            <div className="relative flex items-start gap-2.5">
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                  tone.tile,
                )}
              >
                <Icon name={kpi.icon} className="h-[17px] w-[17px]" strokeWidth={1.7} />
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="truncate text-[11.5px] leading-tight text-muted">{kpi.label}</p>
                <p className="mt-1 text-[23px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
                  {kpi.value}
                </p>
              </div>
            </div>

            <div className="relative mt-3 flex items-end justify-between gap-2">
              <p className="min-w-0 text-[10px] leading-tight">
                <span
                  className={cn(
                    "font-medium",
                    kpi.trend === "up" ? "text-success" : "text-warn",
                  )}
                >
                  <span aria-hidden>{kpi.trend === "up" ? "↑" : "↓"}</span> {kpi.delta}
                </span>
                <span className="ml-1 text-subtle">{kpi.caption}</span>
              </p>
              <Sparkline
                data={kpi.series}
                tone={tone.spark}
                width={56}
                height={24}
                className="shrink-0"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
