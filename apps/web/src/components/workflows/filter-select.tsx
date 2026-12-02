"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export function FilterSelect({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  size = "sm",
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div className={cn("relative", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className={cn(
          "w-full appearance-none rounded-lg border border-line bg-elevated/60 text-ink outline-none transition-colors hover:border-line-strong focus:border-brand/60 focus-visible:border-brand/60",
          size === "sm"
            ? "h-8 pl-2.5 pr-7 text-[11.5px]"
            : "h-9 pl-3 pr-8 text-[12.5px]",
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        name="chevron-down"
        className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-subtle"
      />
    </div>
  );
}
