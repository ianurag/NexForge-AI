import { useId } from "react";
import { cn } from "@/lib/utils";

type Tone = "brand" | "success" | "warn" | "danger" | "muted" | "violet" | "accent";

const stroke: Record<Tone, string> = {
  brand: "var(--nf-brand)",
  success: "var(--nf-success)",
  warn: "var(--nf-warn)",
  danger: "var(--nf-danger)",
  muted: "var(--nf-subtle)",
  violet: "var(--nf-chart-3)",
  accent: "var(--nf-accent)",
};

function smooth(points: { x: number; y: number }[]) {
  return points.reduce((acc, p, i, arr) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C ${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
  }, "");
}

export function Sparkline({
  data,
  tone = "brand",
  className,
  width = 96,
  height = 30,
  fill = true,
}: {
  data: number[];
  tone?: Tone;
  className?: string;
  width?: number;
  height?: number;
  fill?: boolean;
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gid = `spark-${rawId}`;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  const pad = 3;

  const points = data.map((v, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - pad - ((v - min) / span) * (height - pad * 2),
  }));

  const line = smooth(points);
  const area = `${line} L ${width},${height} L 0,${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("overflow-visible", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke[tone]} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke[tone]} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill ? <path d={area} fill={`url(#${gid})`} /> : null}
      <path
        d={line}
        fill="none"
        stroke={stroke[tone]}
        strokeWidth="1.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
