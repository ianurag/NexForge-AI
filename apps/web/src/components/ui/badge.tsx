import * as React from "react";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/lib/types";

type Tone = "neutral" | "brand" | "success" | "warn" | "danger" | "info";

const toneClasses: Record<Tone, string> = {
  neutral: "border-line bg-elevated text-muted",
  brand: "border-brand/25 bg-brand-soft text-brand-strong",
  success: "border-success/25 bg-success-soft text-success",
  warn: "border-warn/25 bg-warn-soft text-warn",
  danger: "border-danger/25 bg-danger-soft text-danger",
  info: "border-info/25 bg-info-soft text-info",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  dot,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[11px] font-medium leading-none",
        toneClasses[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

const statusMap: Record<
  ProjectStatus,
  { label: string; tone: Tone }
> = {
  running: { label: "Running", tone: "brand" },
  approval: { label: "Approval", tone: "warn" },
  "at-risk": { label: "At Risk", tone: "danger" },
  completed: { label: "Completed", tone: "success" },
};

export function StatusPill({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const s = statusMap[status];
  return (
    <Badge tone={s.tone} dot className={className}>
      {s.label}
    </Badge>
  );
}

export function PriorityChip({ priority }: { priority: "High" | "Medium" | "Low" }) {
  const tone: Tone =
    priority === "High" ? "danger" : priority === "Medium" ? "warn" : "neutral";
  return (
    <Badge tone={tone} className="rounded-md px-1.5">
      {priority}
    </Badge>
  );
}

export function EnvPill({ status }: { status: "healthy" | "degraded" | "down" }) {
  const map = {
    healthy: { tone: "success" as Tone, label: "Healthy" },
    degraded: { tone: "warn" as Tone, label: "Degraded" },
    down: { tone: "danger" as Tone, label: "Down" },
  };
  const s = map[status];
  return (
    <Badge tone={s.tone} dot>
      {s.label}
    </Badge>
  );
}
