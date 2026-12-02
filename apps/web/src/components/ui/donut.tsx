import { cn } from "@/lib/utils";

type Tone = "brand" | "success" | "warn" | "danger";

const stroke: Record<Tone, string> = {
  brand: "var(--nf-brand)",
  success: "var(--nf-success)",
  warn: "var(--nf-warn)",
  danger: "var(--nf-danger)",
};

export function Donut({
  value,
  size = 112,
  thickness = 9,
  tone = "brand",
  trackOpacity = 0.14,
  className,
  children,
  label,
}: {
  value: number;
  size?: number;
  thickness?: number;
  tone?: Tone;
  trackOpacity?: number;
  className?: string;
  children?: React.ReactNode;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${clamped}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={stroke[tone]}
          strokeOpacity={trackOpacity}
          strokeWidth={thickness}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={stroke[tone]}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.16,1,0.3,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
}
