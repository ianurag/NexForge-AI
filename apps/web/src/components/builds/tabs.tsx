"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export type BuildTab =
  | "overview"
  | "runs"
  | "pipelines"
  | "artifacts"
  | "configuration";

const tabs: { id: BuildTab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "dashboard" },
  { id: "runs", label: "Build Runs", icon: "play" },
  { id: "pipelines", label: "Pipelines", icon: "workflow" },
  { id: "artifacts", label: "Artifacts", icon: "boxes" },
  { id: "configuration", label: "Configuration", icon: "settings" },
];

export function BuildTabs({
  active,
  onChange,
  counts,
}: {
  active: BuildTab;
  onChange: (tab: BuildTab) => void;
  counts?: Partial<Record<BuildTab, number>>;
}) {
  return (
    <div
      role="tablist"
      aria-label="Build views"
      className="no-scrollbar -mx-1 flex items-center gap-0.5 overflow-x-auto border-b border-line px-1"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        const count = counts?.[tab.id];
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-[12.5px] font-medium transition-colors",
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
            {typeof count === "number" ? (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[9.5px] leading-[15px] tnum",
                  isActive ? "bg-brand/15 text-brand" : "bg-elevated text-subtle",
                )}
              >
                {count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
