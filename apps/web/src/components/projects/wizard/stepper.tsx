import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export function Stepper({
  steps,
  current,
  onSelect,
}: {
  steps: string[];
  current: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-1">
      <ol className="flex min-w-max items-center gap-2 sm:gap-3">
        {steps.map((label, i) => {
          const active = i === current;
          const done = i < current;
          return (
            <li key={label} className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "group flex items-center gap-2.5 rounded-full py-1 pl-1 pr-1 transition-colors sm:pr-2.5",
                  active &&
                    "border border-brand/35 bg-brand-soft/70 pr-3 shadow-[0_0_0_1px_rgba(34,211,238,0.08)] sm:pr-4",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[12px] font-semibold tabular-nums transition-colors",
                    active
                      ? "border-transparent bg-gradient-to-br from-[#3d7bff] to-[#1b4ddb] text-white shadow-[0_0_18px_rgba(61,123,255,0.55)]"
                      : done
                        ? "border-brand/40 bg-brand-soft text-brand"
                        : "border-line-strong bg-elevated text-subtle group-hover:text-muted",
                  )}
                >
                  {done ? <Icon name="check" className="h-4 w-4" strokeWidth={2.2} /> : i + 1}
                </span>
                <span
                  className={cn(
                    "whitespace-nowrap text-[12.5px] font-medium transition-colors",
                    active ? "text-ink" : done ? "text-muted" : "text-subtle",
                  )}
                >
                  {label}
                </span>
              </button>

              {i < steps.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    "h-px w-6 shrink-0 sm:w-8 lg:w-12 xl:w-16",
                    i < current
                      ? "bg-brand/40"
                      : "bg-gradient-to-r from-line via-line-strong to-line",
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
