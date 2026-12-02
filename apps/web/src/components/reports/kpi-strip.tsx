"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export type ReportKpi = {
  id: string;
  label: string;
  value: string;
  delta: string;
  suffix?: string;
  trend: "up" | "down";
  good: boolean;
  tone: "brand" | "success";
  icon: string;
};

const tones = {
  brand: "border-brand/25 bg-brand-soft text-brand",
  success: "border-success/25 bg-success-soft text-success",
};

export function ReportKpiStrip({
  kpis,
  onDrill,
}: {
  kpis: ReportKpi[];
  onDrill: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 xl:grid-cols-5">
      {kpis.map((kpi) => (
        <button
          key={kpi.id}
          type="button"
          onClick={() => onDrill(kpi.id)}
          className="nf-card group relative flex min-w-0 flex-col p-3 text-left transition-colors hover:border-line-strong"
        >
          <div className="flex items-start gap-2.5">
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                tones[kpi.tone],
              )}
            >
              <Icon name={kpi.icon} className="h-[17px] w-[17px]" strokeWidth={1.7} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] font-medium leading-tight text-muted sm:truncate sm:text-[11px]">
                {kpi.label}
              </p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <p className="text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
                  {kpi.value}
                </p>
                <Icon
                  name="arrow-right"
                  className="h-3 w-3 shrink-0 -rotate-45 text-subtle opacity-0 transition-opacity group-hover:opacity-100"
                />
              </div>
            </div>
          </div>

          <p
            className={cn(
              "mt-2 flex flex-wrap items-center gap-1 text-[10px] font-medium",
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
            {kpi.delta}
            {kpi.suffix ? (
              <span className="font-normal text-subtle">{kpi.suffix}</span>
            ) : null}
          </p>
        </button>
      ))}
    </div>
  );
}
