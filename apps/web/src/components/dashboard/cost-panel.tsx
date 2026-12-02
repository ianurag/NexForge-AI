import { costSeries, costSummary } from "@/lib/data";
import { formatCurrency } from "@/lib/utils";
import { AreaChart } from "@/components/ui/area-chart";
import { PanelHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";

export function CostPanel() {
  return (
    <section className="nf-card flex h-full flex-col">
      <PanelHeader
        icon="circle-dollar"
        title="AI Cost & Usage"
        action={
          <button className="flex items-center gap-1.5 rounded-md border border-line bg-elevated/60 px-2 py-1 text-[11px] font-medium text-muted transition-colors hover:text-ink">
            Last 30 days
            <Icon name="chevron-down" className="h-3 w-3 text-subtle" />
          </button>
        }
      />

      <div className="flex flex-wrap items-end gap-x-8 gap-y-3 px-5 pb-1">
        <div>
          <p className="nf-eyebrow">Total Tokens</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
              {costSummary.tokens}
            </span>
            <span className="text-[11px] font-semibold text-success">
              ↑ {costSummary.tokensDelta}
            </span>
          </p>
        </div>
        <div>
          <p className="nf-eyebrow">AI Cost</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
              {formatCurrency(costSummary.cost)}
            </span>
            <span className="text-[11px] font-semibold text-success">
              ↓ {costSummary.costDelta}
            </span>
          </p>
        </div>
        <div className="ml-auto hidden text-right sm:block">
          <p className="nf-eyebrow">Peak day</p>
          <p className="mt-1 font-mono text-[11.5px] text-muted">
            {costSummary.peak.label} · {costSummary.peak.value}
          </p>
        </div>
      </div>

      <div className="mt-2 px-2 pb-2">
        <AreaChart data={costSeries} height={168} />
      </div>
    </section>
  );
}
