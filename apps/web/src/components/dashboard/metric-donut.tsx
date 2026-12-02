import type { Metric } from "@/lib/types";
import { Donut } from "@/components/ui/donut";

export function MetricDonut({
  metric,
  tone = "brand",
}: {
  metric: Metric;
  tone?: "brand" | "success" | "warn";
}) {
  return (
    <section className="nf-card flex h-full flex-col p-4">
      <p className="text-[11.5px] font-medium text-muted">{metric.label}</p>

      <div className="flex flex-1 items-center justify-center py-2.5">
        <Donut value={metric.value} size={104} thickness={8} tone={tone} label={`${metric.label}: ${metric.value}%`}>
          <span className="text-[21px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
            {metric.value}
            <span className="text-[12px] text-muted">%</span>
          </span>
        </Donut>
      </div>

      <p className="text-center font-mono text-[10.5px] text-subtle tnum">{metric.caption}</p>
      <p className="mt-1.5 text-center text-[10.5px] font-medium text-success">
        ↑ {metric.delta} vs. last month
      </p>
    </section>
  );
}
