import { cn } from "@/lib/utils";

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={cn("nf-skeleton", className)} style={style} />;
}

export function ChartSkeleton({ height = 180 }: { height?: number }) {
  const bars = [38, 52, 44, 61, 57, 72, 66, 81, 74, 88, 79, 94];
  return (
    <div className="flex items-end gap-1.5 px-5 pb-5" style={{ height }}>
      {bars.map((h, i) => (
        <Skeleton key={i} className="flex-1 rounded-sm" style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}
