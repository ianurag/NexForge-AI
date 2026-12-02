"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";

type Tone = "success" | "warn" | "danger" | "brand" | "neutral" | "info";

/* ------------------------------------------------------------------ */
/* KPI card                                                            */
/* ------------------------------------------------------------------ */

export function AdminKpi({
  label,
  value,
  delta,
  suffix,
  tone = "brand",
  icon,
  onClick,
  series,
}: {
  label: string;
  value: string;
  delta?: string;
  suffix?: string;
  tone?: Tone;
  icon: string;
  onClick?: () => void;
  series?: number[];
}) {
  const toneClass = {
    success: "border-success/25 bg-success-soft text-success",
    warn: "border-warn/25 bg-warn-soft text-warn",
    danger: "border-danger/25 bg-danger-soft text-danger",
    brand: "border-brand/25 bg-brand-soft text-brand",
    neutral: "border-line bg-elevated text-muted",
    info: "border-info/25 bg-info-soft text-info",
  }[tone];

  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "nf-card group flex min-w-0 items-start gap-2.5 p-3 text-left transition-colors",
        onClick && "hover:border-line-strong",
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
          toneClass,
        )}
      >
        <Icon name={icon} className="h-[17px] w-[17px]" strokeWidth={1.7} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-medium leading-tight text-muted sm:truncate sm:text-[10.5px]">
          {label}
        </span>
        <span className="mt-0.5 block text-[19px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
          {value}
        </span>
        {delta ? (
          <span className="mt-1 block text-[9.5px] leading-tight">
            <span className="font-medium text-success">{delta}</span>
            {suffix ? <span className="ml-1 text-subtle">{suffix}</span> : null}
          </span>
        ) : null}
      </span>
      {series ? (
        <span className="hidden shrink-0 sm:block">
          <Spark series={series} />
        </span>
      ) : null}
    </Wrapper>
  );
}

function Spark({ series }: { series: number[] }) {
  const max = Math.max(...series);
  const min = Math.min(...series);
  const span = max - min || 1;
  const points = series
    .map((value, index) => {
      const x = (index / (series.length - 1)) * 44;
      const y = 18 - ((value - min) / span) * 16;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width="44" height="20" className="mt-4 shrink-0 opacity-80" aria-hidden>
      <polyline
        points={points}
        fill="none"
        stroke="var(--nf-brand)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Section card                                                        */
/* ------------------------------------------------------------------ */

export function AdminPanel({
  icon,
  title,
  subtitle,
  action,
  children,
  className,
  padded = true,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={cn("nf-card flex min-w-0 flex-col", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name={icon} className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[13px] font-semibold text-ink">{title}</h2>
            {subtitle ? (
              <p className="truncate text-[10.5px] text-subtle">{subtitle}</p>
            ) : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn("min-w-0 flex-1", padded && "px-4 pb-3.5")}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sub-tabs                                                            */
/* ------------------------------------------------------------------ */

export function SubTabs<T extends string>({
  tabs,
  active,
  onChange,
  ariaLabel,
  className,
}: {
  tabs: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "no-scrollbar -mx-1 flex items-center gap-0.5 overflow-x-auto border-b border-line px-1",
        className,
      )}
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
              "-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-2 text-[11.5px] font-medium transition-colors",
              isActive
                ? "border-brand text-ink"
                : "border-transparent text-muted hover:text-ink",
            )}
          >
            {tab.label}
            {typeof tab.count === "number" ? (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[9px] leading-[14px] tnum",
                  isActive ? "bg-brand/15 text-brand" : "bg-elevated text-subtle",
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Status & severity                                                   */
/* ------------------------------------------------------------------ */

const statusTone: Record<string, Tone> = {
  active: "success",
  enabled: "success",
  connected: "success",
  healthy: "success",
  indexed: "success",
  verified: "success",
  enforced: "success",
  approved: "success",
  successful: "success",
  resolved: "success",
  passed: "success",
  complete: "success",
  accepted: "success",
  invite: "info",
  invited: "info",
  pending: "warn",
  draft: "neutral",
  paused: "warn",
  warned: "warn",
  degraded: "warn",
  expiring: "warn",
  indexing: "warn",
  stale: "warn",
  unverified: "warn",
  investigating: "warn",
  running: "brand",
  in_progress: "brand",
  blocked: "danger",
  failed: "danger",
  error: "danger",
  revoked: "danger",
  suspended: "danger",
  disabled: "neutral",
  offline: "danger",
  open: "warn",
};

export function StatusPill({
  status,
  label,
  dot = true,
  className,
}: {
  status: string;
  label?: string;
  dot?: boolean;
  className?: string;
}) {
  const key = status.toLowerCase().replace(/[^a-z]+/g, "_");
  const tone = statusTone[key] ?? "neutral";
  const text = label ?? status.replace(/_/g, " ");
  return (
    <Badge
      tone={tone}
      dot={dot}
      className={cn("px-1.5 py-[2px] text-[9px] capitalize", className)}
    >
      {text}
    </Badge>
  );
}

const severityClass: Record<string, string> = {
  critical: "border-danger/35 bg-danger-soft text-danger",
  high: "border-danger/25 bg-danger-soft text-danger",
  medium: "border-warn/25 bg-warn-soft text-warn",
  low: "border-line bg-elevated text-muted",
};

export function SeverityPill({ severity }: { severity: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-1.5 py-[2px] text-[9px] font-medium capitalize",
        severityClass[severity] ?? severityClass.low,
      )}
    >
      {severity}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

export function AdminEmpty({
  icon = "search",
  title,
  detail,
  action,
}: {
  icon?: string;
  title: string;
  detail?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-5 py-10 text-center">
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-elevated text-subtle">
        <Icon name={icon} className="h-4 w-4" />
      </span>
      <p className="text-[12px] font-medium text-ink">{title}</p>
      {detail ? <p className="max-w-[300px] text-[10.5px] text-muted">{detail}</p> : null}
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Field rows                                                          */
/* ------------------------------------------------------------------ */

export function FieldGrid({
  rows,
  columns = 2,
}: {
  rows: [string, React.ReactNode][];
  columns?: 1 | 2 | 3;
}) {
  const cols =
    columns === 1 ? "grid-cols-1" : columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return (
    <dl className={cn("grid gap-2", cols)}>
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="min-w-0 rounded-lg border border-line bg-elevated/30 px-2.5 py-2"
        >
          <dt className="text-[9px] uppercase tracking-wide text-subtle">{label}</dt>
          <dd className="mt-0.5 truncate text-[11px] font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProtectedNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-warn/25 bg-warn-soft px-2.5 py-2">
      <Icon name="lock" className="mt-0.5 h-3 w-3 shrink-0 text-warn" />
      <p className="text-[10px] leading-relaxed text-muted">{children}</p>
    </div>
  );
}

export function AdminLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-[10.5px] font-medium text-brand transition-colors hover:text-brand-strong"
    >
      {children}
      <Icon name="arrow-right" className="h-3 w-3" />
    </Link>
  );
}
