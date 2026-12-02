import * as React from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("nf-card", className)} {...props}>
      {children}
    </div>
  );
}

export function PanelHeader({
  icon,
  title,
  subtitle,
  action,
  className,
  compact,
}: {
  icon?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-x-4 gap-y-2",
        compact ? "px-4 pb-2 pt-3" : "px-5 pb-3 pt-4",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5" style={{ minWidth: 160 }}>
        {icon ? (
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name={icon} className="h-[15px] w-[15px]" />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-[14px] font-semibold leading-snug tracking-[-0.01em] text-ink">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 truncate text-[12px] text-subtle">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line", className)} />;
}
