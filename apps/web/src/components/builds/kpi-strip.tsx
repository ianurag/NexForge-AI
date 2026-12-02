"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Sparkline } from "@/components/ui/sparkline";

type Tone = "brand" | "success" | "danger" | "warn";

const tones: Record<
  Tone,
  { tile: string; glow: string; spark: "brand" | "success" | "danger" | "warn"; text: string }
> = {
  brand: {
    tile: "border-brand/25 bg-brand-soft text-brand",
    glow: "bg-brand/12",
    spark: "brand",
    text: "text-brand",
  },
  success: {
    tile: "border-success/25 bg-success-soft text-success",
    glow: "bg-success/10",
    spark: "success",
    text: "text-success",
  },
  danger: {
    tile: "border-danger/25 bg-danger-soft text-danger",
    glow: "bg-danger/10",
    spark: "danger",
    text: "text-danger",
  },
  warn: {
    tile: "border-warn/25 bg-warn-soft text-warn",
    glow: "bg-warn/10",
    spark: "warn",
    text: "text-warn",
  },
};

export type BuildKpi = {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down";
  good: boolean;
  tone: Tone;
  icon: string;
  series: number[];
};

export function BuildKpiStrip({ kpis }: { kpis: BuildKpi[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3 xl:grid-cols-5">
      {kpis.map((kpi) => {
        const tone = tones[kpi.tone];
        const positive = kpi.good;
        return (
          <div key={kpi.id} className="nf-card relative overflow-hidden p-3 sm:p-3.5">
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
                <p className="truncate text-[11.5px] font-medium text-muted">{kpi.label}</p>
                <p className="mt-1 text-[20px] font-semibold leading-none tracking-[-0.03em] text-ink tnum sm:text-[23px]">
                  {kpi.value}
                </p>
              </div>
            </div>

            <div className="relative mt-2 flex items-end justify-between gap-2">
              <p
                className={cn(
                  "flex min-w-0 items-center gap-1 whitespace-nowrap text-[10px] font-medium",
                  positive ? "text-success" : "text-danger",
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
              </p>
              <Sparkline
                data={kpi.series}
                tone={tone.spark}
                width={76}
                height={28}
                className="hidden shrink-0 opacity-90 sm:block"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
