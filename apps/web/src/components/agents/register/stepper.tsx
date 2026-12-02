"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { agentSteps } from "./data";

export function AgentStepper({
  current,
  onSelect,
}: {
  current: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-1">
      <ol className="flex min-w-max items-center gap-2 sm:gap-3">
        {agentSteps.map((step, index) => {
          const active = index === current;
          const done = index < current;

          return (
            <li key={step.label} className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={active ? "step" : undefined}
                aria-label={`${step.label}${done ? " — completed" : ""}`}
                className={cn(
                  "group flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 text-left transition-colors",
                  active && "bg-brand-soft/60 pr-3",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[12px] font-semibold tnum transition-colors",
                    active
                      ? "border-transparent bg-gradient-to-br from-[#3d7bff] to-[#1b4ddb] text-white shadow-[0_0_18px_rgba(61,123,255,0.5)]"
                      : done
                        ? "border-success/40 bg-success-soft text-success"
                        : "border-line-strong bg-elevated text-subtle group-hover:text-muted",
                  )}
                >
                  {done ? <Icon name="check" className="h-4 w-4" strokeWidth={2.4} /> : index + 1}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "hidden whitespace-nowrap text-[12.5px] font-semibold transition-colors min-[1420px]:block",
                      active ? "text-ink" : done ? "text-muted" : "text-subtle",
                    )}
                  >
                    {step.label}
                  </span>
                  <span
                    className={cn(
                      "block whitespace-nowrap text-[12px] font-semibold transition-colors min-[1420px]:hidden",
                      active ? "text-ink" : done ? "text-muted" : "text-subtle",
                    )}
                  >
                    {step.short}
                  </span>
                  <span className="hidden whitespace-nowrap text-[10px] leading-snug text-subtle min-[1420px]:block">
                    {step.description}
                  </span>
                </span>
              </button>

              {index < agentSteps.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    "h-px w-5 shrink-0 border-t border-dashed sm:w-8 lg:w-10",
                    index < current ? "border-brand/50" : "border-line-strong",
                  )}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
