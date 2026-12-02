"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { useId } from "react";

const tones = {
  success: "bg-success",
  brand: "bg-brand",
  warn: "bg-warn",
  muted: "bg-subtle",
};

const stroke = {
  success: "var(--nf-success)",
  brand: "var(--nf-brand)",
  warn: "var(--nf-warn)",
  muted: "var(--nf-subtle)",
};

export function SdlcDonut({
  slices,
  centerValue,
  centerLabel,
  compact = false,
}: {
  slices: { label: string; value: number; tone: keyof typeof tones }[];
  centerValue: string;
  centerLabel: string;
  compact?: boolean;
}) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const size = compact ? 116 : 132;
  const thickness = 12;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;

  let offset = 0;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-4",
        compact && "flex-nowrap gap-3",
      )}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="-rotate-90"
          role="img"
          aria-label={`${centerLabel}: ${centerValue}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--nf-line)"
            strokeWidth={thickness}
          />
          {slices.map((slice) => {
            const length = (slice.value / 100) * c;
            const dash = `${Math.max(0, length - 3)} ${c}`;
            const el = (
              <circle
                key={`${raw}-${slice.label}`}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={stroke[slice.tone]}
                strokeWidth={thickness}
                strokeLinecap="round"
                strokeDasharray={dash}
                strokeDashoffset={-offset}
                style={{ transition: "stroke-dasharray 700ms ease-out" }}
              />
            );
            offset += length;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[21px] font-semibold leading-none tracking-[-0.03em] text-ink tnum">
            {centerValue}
          </span>
          <span className="mt-0.5 text-[9px] text-subtle">{centerLabel}</span>
        </div>
      </div>

      <ul className={cn("min-w-[140px] flex-1", compact ? "space-y-1" : "space-y-1.5")}>
        {slices.map((slice) => (
          <li key={slice.label} className="flex items-center gap-2">
            <span className={cn("h-2 w-2 shrink-0 rounded-full", tones[slice.tone])} />
            <span className="min-w-0 flex-1 truncate text-[10.5px] text-muted">
              {slice.label}
            </span>
            <span className="shrink-0 text-[10px] font-medium text-ink tnum">
              {slice.value}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VelocityChart({
  data,
}: {
  data: { label: string; value: number }[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gid = `vel-${raw}`;

  const W = 420;
  const H = 168;
  const padTop = 22;
  const padBottom = 22;
  const max = 100;

  const x = (i: number) => (i / (data.length - 1)) * (W - 16) + 8;
  const y = (v: number) => padTop + (1 - v / max) * (H - padTop - padBottom);

  const points = data.map((d, i) => ({ x: x(i), y: y(d.value) }));
  const line = points.reduce((acc, p, i, arr) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C ${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
  }, "");
  const area = `${line} L ${W - 8},${H - padBottom} L 8,${H - padBottom} Z`;
  const last = data.length - 1;
  const activeIndex = hover ?? last;
  const active = data[activeIndex];

  return (
    <div className="flex gap-1">
      <div className="flex w-7 shrink-0 flex-col justify-between py-2.5 pb-7 text-right">
        {[100, 80, 60, 40, 20, 0].map((tick) => (
          <span key={tick} className="font-mono text-[9px] text-subtle tnum">
            {tick}
          </span>
        ))}
      </div>

      <div className="relative min-w-0 flex-1">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          style={{ height: 180 }}
          role="img"
          aria-label="Delivery velocity by week"
        >
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--nf-brand)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--nf-brand)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 20, 40, 60, 80, 100].map((tick) => {
            const gy = y(tick);
            return (
              <line
                key={tick}
                x1="0"
                x2={W}
                y1={gy}
                y2={gy}
                stroke="var(--nf-line)"
                strokeDasharray="3 5"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}

          <path d={area} fill={`url(#${gid})`} />
          <path
            d={line}
            fill="none"
            stroke="var(--nf-brand)"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />

          {points.map((p, i) => (
            <circle
              key={`pt-${data[i].label}`}
              cx={p.x}
              cy={p.y}
              r={hover === i ? 4.5 : 3.5}
              fill="var(--nf-bg)"
              stroke="var(--nf-brand)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        <div className="absolute inset-0 flex">
          {data.map((item, i) => (
            <span
              key={`hit-${item.label}`}
              className="h-full flex-1"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between px-1">
          {data.map((item) => (
            <span key={`lbl-${item.label}`} className="text-[9.5px] text-subtle">
              {item.label}
            </span>
          ))}
        </div>

        <div
          className="pointer-events-none absolute rounded-md bg-brand px-2 py-1 text-center shadow-pop"
          style={{
            left: `${(points[activeIndex].x / W) * 100}%`,
            top: `${(points[activeIndex].y / H) * 100}%`,
            marginTop: -14,
            transform:
              activeIndex === last
                ? "translate(-88%, -100%)"
                : activeIndex === 0
                  ? "translate(-12%, -100%)"
                  : "translate(-50%, -100%)",
          }}
        >
          <span className="block text-[11.5px] font-semibold leading-tight text-white tnum">
            {active.value}
          </span>
        </div>
      </div>
    </div>
  );
}

export function CostBars({
  data,
}: {
  data: { label: string; value: number; short?: string }[];
}) {
  const max = Math.ceil(Math.max(...data.map((d) => d.value)) / 400) * 400;
  const ticks = [0, 400, 800, 1200, 1600];

  return (
    <div>
      <div className="relative flex gap-2">
        <div className="flex w-9 shrink-0 flex-col justify-between py-0 pb-5 text-right">
          {[...ticks].reverse().map((tick) => (
            <span key={tick} className="font-mono text-[9px] text-subtle tnum">
              {tick === 0
                ? "$0"
                : tick < 1000
                  ? `$${tick}`
                  : `$${(tick / 1000).toFixed(1)}K`}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative h-[150px]">
            {ticks.map((tick) => (
              <span
                key={tick}
                aria-hidden
                className="absolute inset-x-0 border-t border-dashed border-line/70"
                style={{ bottom: `${(tick / max) * 100}%` }}
              />
            ))}

            <div className="absolute inset-0 flex items-end justify-between gap-2">
              {data.map((item) => (
                <div
                  key={item.label}
                  className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                >
                  <span className="mb-1 text-[9.5px] font-medium text-ink tnum">
                    ${item.value.toLocaleString()}
                  </span>
                  <div
                    className="w-full max-w-[42px] rounded-t-md bg-brand/85 transition-colors group-hover:bg-brand"
                    style={{ height: `${(item.value / max) * 100}%` }}
                    title={`${item.label}: $${item.value.toLocaleString()}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-1.5 flex items-start justify-between gap-0.5">
            {data.map((item) => (
              <span
                key={item.label}
                title={item.label}
                className="min-w-0 flex-1 truncate text-center text-[8.5px] leading-tight text-subtle sm:text-[9px]"
              >
                <span className="min-[1600px]:hidden">{item.short ?? item.label}</span>
                <span className="hidden min-[1600px]:inline">{item.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function QuickReports({
  reports,
  onOpen,
}: {
  reports: { id: string; title: string; detail: string; icon: string }[];
  onOpen: (id: string) => void;
}) {
  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-center gap-2 px-4 pb-2.5 pt-3.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
          <Icon name="sparkles" className="h-3.5 w-3.5" />
        </span>
        <h2 className="text-[13px] font-semibold text-ink">Quick Reports</h2>
      </div>

      <ul className="flex-1 divide-y divide-line border-t border-line">
        {reports.map((report) => (
          <li key={report.id}>
            <button
              type="button"
              onClick={() => onOpen(report.id)}
              className="group flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-elevated/30"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
                <Icon name={report.icon} className="h-3.5 w-3.5" strokeWidth={1.7} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11.5px] font-medium text-ink">
                  {report.title}
                </span>
                <span className="block truncate text-[10px] text-subtle">
                  {report.detail}
                </span>
              </span>
              <Icon
                name="chevron-right"
                className="h-3.5 w-3.5 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-muted"
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
