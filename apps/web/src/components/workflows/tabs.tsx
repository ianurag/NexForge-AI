"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export type WorkflowTab =
  | "overview"
  | "all"
  | "templates"
  | "executions"
  | "versions"
  | "analytics"
  | "settings";

const tabs: { id: WorkflowTab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "dashboard" },
  { id: "all", label: "All Workflows", icon: "workflow" },
  { id: "templates", label: "Templates", icon: "layers" },
  { id: "executions", label: "Executions", icon: "play" },
  { id: "versions", label: "Versions", icon: "git-branch" },
  { id: "analytics", label: "Analytics", icon: "bar-chart" },
  { id: "settings", label: "Settings", icon: "settings" },
];

export function WorkflowTabs({
  active,
  onChange,
}: {
  active: WorkflowTab;
  onChange: (tab: WorkflowTab) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Workflow views"
      className="no-scrollbar -mx-1 flex items-center gap-0.5 overflow-x-auto border-b border-line px-1"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2.5 text-[12.5px] font-medium transition-colors",
              isActive
                ? "border-brand bg-gradient-to-b from-brand/10 to-transparent text-ink"
                : "border-transparent text-muted hover:bg-elevated/40 hover:text-ink",
            )}
          >
            <Icon
              name={tab.icon}
              className={cn("h-[15px] w-[15px]", isActive ? "text-brand" : "text-subtle")}
              strokeWidth={1.7}
            />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
