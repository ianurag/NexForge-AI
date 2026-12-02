import { cn } from "@/lib/utils";

type Tone = "brand" | "success" | "warn" | "danger" | "neutral";

const tones: Record<Tone, string> = {
  brand: "bg-brand",
  success: "bg-success",
  warn: "bg-warn",
  danger: "bg-danger",
  neutral: "bg-subtle",
};

export function Progress({
  value,
  tone = "brand",
  className,
  height = 6,
  label,
}: {
  value: number;
  tone?: Tone;
  className?: string;
  height?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("relative w-full overflow-hidden rounded-full bg-elevated", className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Progress"}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-out", tones[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
