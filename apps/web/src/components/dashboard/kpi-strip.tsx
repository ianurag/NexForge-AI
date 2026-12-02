import { kpis } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Sparkline } from "@/components/ui/sparkline";

export function KpiStrip() {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {kpis.map((kpi) => (
        <div
          key={kpi.id}
          className="group nf-card relative overflow-hidden p-4 transition-colors hover:border-line-strong"
        >
          <p className="truncate text-[11.5px] font-medium leading-tight text-muted">
            {kpi.label}
          </p>

          <div className="mt-1.5 flex items-end justify-between gap-2">
            <p className="text-[24px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
              {kpi.value}
            </p>
            <Sparkline
              data={kpi.series}
              tone={kpi.good ? "brand" : "danger"}
              width={54}
              height={24}
              className="mb-0.5 shrink-0 opacity-90"
            />
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 text-[11.5px] font-semibold",
                kpi.good ? "text-success" : "text-danger",
              )}
            >
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" aria-hidden>
                {kpi.trend === "down" ? (
                  <path
                    d="M2.5 4.5L6 8l3.5-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M2.5 7.5L6 4l3.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
              {kpi.delta}
            </span>
            <span className="truncate text-[11px] text-subtle">vs. last month</span>
          </div>
        </div>
      ))}
    </div>
  );
}
