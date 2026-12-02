"use client";

import { useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { CostPoint } from "@/lib/types";

function smoothPath(points: { x: number; y: number }[]) {
  return points.reduce((acc, p, i, arr) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C ${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
  }, "");
}

export function AreaChart({
  data,
  height = 190,
  className,
  unit = "M",
  peakLabel,
}: {
  data: CostPoint[];
  height?: number;
  className?: string;
  unit?: string;
  peakLabel?: { label: string; value: string };
}) {
  const gid = `area-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const W = 640;
  const H = height;
  const padTop = 18;
  const padBottom = 26;

  const max = Math.max(...data.map((d) => d.value));
  const yMax = Math.ceil(max / 4) * 4;

  const x = (i: number) => (i / (data.length - 1)) * W;
  const y = (v: number) => padTop + (1 - v / yMax) * (H - padTop - padBottom);

  const points = data.map((d, i) => ({ x: x(i), y: y(d.value) }));
  const line = smoothPath(points);
  const area = `${line} L ${W},${H - padBottom} L 0,${H - padBottom} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];
  const active = hover !== null ? data[hover] : null;

  const labels = useMemo(() => {
    const idxs = [0, Math.floor(data.length / 2), data.length - 1];
    return idxs.map((i) => ({ i, text: data[i].label }));
  }, [data]);

  return (
    <div ref={wrapRef} className={cn("relative w-full", className)} style={{ height: H }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-full w-full"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / rect.width;
          const idx = Math.round(ratio * (data.length - 1));
          setHover(Math.max(0, Math.min(data.length - 1, idx)));
        }}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label="AI token consumption over the last 30 days"
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--nf-brand)" stopOpacity="0.34" />
            <stop offset="55%" stopColor="var(--nf-brand)" stopOpacity="0.1" />
            <stop offset="100%" stopColor="var(--nf-brand)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridLines.map((g) => {
          const gy = padTop + g * (H - padTop - padBottom);
          return (
            <line
              key={g}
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

        {active && hover !== null ? (
          <g>
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={padTop - 6}
              y2={H - padBottom}
              stroke="var(--nf-brand)"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={x(hover)} cy={y(active.value)} r="8" fill="var(--nf-brand)" fillOpacity="0.18" />
            <circle
              cx={x(hover)}
              cy={y(active.value)}
              r="3.5"
              fill="var(--nf-bg)"
              stroke="var(--nf-brand)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ) : null}

        {labels.map((l) => (
          <text
            key={l.i}
            x={x(l.i)}
            y={H - 6}
            textAnchor={l.i === 0 ? "start" : l.i === data.length - 1 ? "end" : "middle"}
            className="fill-[var(--nf-subtle)] text-[10px]"
            style={{ fontSize: 10 }}
          >
            {l.text}
          </text>
        ))}
      </svg>

      {active && hover !== null ? (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-line-strong bg-overlay px-2.5 py-1.5 shadow-pop"
          style={{
            left: `${(hover / (data.length - 1)) * 100}%`,
            top: `${(y(active.value) / H) * 100}%`,
            marginTop: -10,
          }}
        >
          <p className="text-2xs uppercase tracking-wide text-subtle">{active.label}</p>
          <p className="tnum text-[12.5px] font-semibold text-ink">
            {active.value}
            {unit} tokens
          </p>
        </div>
      ) : null}

      {peakLabel && !active ? (
        <div className="pointer-events-none absolute right-0 top-0 text-right">
          <p className="text-2xs uppercase tracking-wide text-subtle">{peakLabel.label}</p>
          <p className="tnum text-[12px] font-medium text-muted">{peakLabel.value}</p>
        </div>
      ) : null}
    </div>
  );
}
