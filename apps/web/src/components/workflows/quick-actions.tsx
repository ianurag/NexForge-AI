import { Icon } from "@/components/ui/icon";
import { PanelHeader } from "@/components/ui/card";

type Action = {
  id: string;
  label: string;
  description: string;
  icon: string;
  tone: "brand" | "accent" | "success" | "neutral";
  onClick: () => void;
};

const toneClass: Record<Action["tone"], string> = {
  brand: "border-brand/25 bg-brand-soft text-brand",
  accent: "border-accent/25 bg-accent/10 text-accent",
  success: "border-success/25 bg-success-soft text-success",
  neutral: "border-line bg-elevated text-muted",
};

export function QuickActions({
  actions,
}: {
  actions: Action[];
}) {
  return (
    <section className="nf-card">
      <PanelHeader icon="zap" title="Quick Actions" subtitle="Common workflow operations" />
      <div className="flex flex-col gap-1 border-t border-line p-2">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={action.onClick}
            className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-elevated/60"
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${toneClass[action.tone]}`}
            >
              <Icon name={action.icon} className="h-[14px] w-[14px]" strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-ink">
                {action.label}
              </span>
              <span className="mt-0.5 block truncate text-[10px] text-subtle">
                {action.description}
              </span>
            </span>
            <Icon
              name="chevron-right"
              className="h-3.5 w-3.5 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-muted"
            />
          </button>
        ))}
      </div>
    </section>
  );
}
