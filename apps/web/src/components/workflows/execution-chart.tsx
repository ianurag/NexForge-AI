"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { trendData, type TrendRange } from "./data";

const ranges: { id: TrendRange; label: string }[] = [
  { id: "7d", label: "7d" },
  { id: "30d", label: "30d" },
  { id: "90d", label: "90d" },
];

const seriesMeta = [
  { key: "success" as const, label: "Success", color: "var(--nf-chart-4)" },
  { key: "running" as const, label: "Running", color: "var(--nf-brand)" },
  { key: "failed" as const, label: "Failed", color: "var(--nf-danger)" },
];

export function ExecutionChart({
  range,
  onRangeChange,
  height = 232,
  showTotals = true,
}: {
  range: TrendRange;
  onRangeChange: (range: TrendRange) => void;
  height?: number;
  showTotals?: boolean;
}) {
  const data = trendData[range];
  const [hover, setHover] = useState<number | null>(null);

  const totals = useMemo(() => {
    return data.success.map((_, i) => ({
      success: data.success[i],
      failed: data.failed[i],
      running: data.running[i],
      total: data.success[i] + data.failed[i] + data.running[i],
    }));
  }, [data]);

  const yMax = useMemo(() => {
    const max = Math.max(...totals.map((t) => t.total));
    const step = max > 40 ? 20 : max > 20 ? 10 : 5;
    return Math.ceil(max / step) * step;
  }, [totals]);

  const grid = [0, 0.25, 0.5, 0.75, 1];
  const slot = 100 / totals.length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {seriesMeta.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-[11px]">
              <span
                className="h-2 w-2 rounded-[2px]"
                style={{ backgroundColor: s.color }}
              />
              <span className="text-muted">{s.label}</span>
              {showTotals ? (
                <span className="font-mono text-[10.5px] text-subtle tnum">
                  {data.totals[s.key]}
                </span>
              ) : null}
            </span>
          ))}
        </div>

        <div className="flex items-center rounded-lg border border-line bg-elevated/50 p-0.5">
          {ranges.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onRangeChange(r.id)}
              aria-pressed={range === r.id}
              className={cn(
                "rounded-[6px] px-2 py-1 text-[10.5px] font-medium transition-colors",
                range === r.id
                  ? "bg-overlay text-ink shadow-sm"
                  : "text-subtle hover:text-ink",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-3 pb-3">
        <div className="relative">
          <div className="relative pt-2" style={{ height }}>
            <div className="absolute inset-y-0 left-0 w-8">
              {grid.map((g) => (
                <span
                  key={g}
                  className={cn(
                    "absolute right-1.5 font-mono text-[9.5px] text-subtle tnum",
                    g !== 1 && "-translate-y-1/2",
                  )}
                  style={g === 1 ? { top: 0 } : { bottom: `${g * 100}%` }}
                >
                  {Math.round(g * yMax)}
                </span>
              ))}
            </div>

            <div className="absolute inset-y-0 left-9 right-0">
              {grid.map((g) => (
                <span
                  key={g}
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 border-t border-dashed",
                    g === 0 ? "border-line-strong" : "border-line/70",
                  )}
                  style={{ bottom: `${g * 100}%` }}
                />
              ))}

              <div className="absolute inset-0 flex items-end justify-between">
                {totals.map((t, i) => {
                  const topKey =
                    t.failed > 0 ? "failed" : t.running > 0 ? "running" : "success";
                  return (
                    <div
                      key={i}
                      className="group relative flex h-full flex-1 items-end justify-center"
                      onMouseEnter={() => setHover(i)}
                      onMouseLeave={() => setHover(null)}
                    >
                      <div className="flex w-[58%] max-w-[26px] flex-col justify-end gap-[2px]">
                        {(["failed", "running", "success"] as const).map((key) => {
                          const value = t[key];
                          if (value === 0) return null;
                          const meta = seriesMeta.find((s) => s.key === key)!;
                          return (
                            <span
                              key={key}
                              className={cn(
                                "block w-full transition-opacity",
                                key === topKey && "rounded-t-[3px]",
                                hover !== null && hover !== i && "opacity-45",
                              )}
                              style={{
                                height: `${(value / yMax) * (height - 2)}px`,
                                backgroundColor: meta.color,
                                minHeight: 3,
                              }}
                            />
                          );
                        })}
                      </div>

                      {hover === i ? (
                        <div
                          className={cn(
                            "pointer-events-none absolute bottom-full z-20 mb-2 w-[134px] rounded-lg border border-line-strong bg-overlay p-2 shadow-pop",
                            i < 2
                              ? "left-0"
                              : i > totals.length - 3
                                ? "right-0"
                                : "left-1/2 -translate-x-1/2",
                          )}
                        >
                          <p className="text-[9.5px] font-medium uppercase tracking-wide text-subtle">
                            {data.ticks.find((tk) => tk.index === i)?.label ??
                              `${data.ticks[0].label} + ${i}`}
                          </p>
                          {seriesMeta.map((s) => (
                            <p
                              key={s.key}
                              className="mt-1 flex items-center justify-between gap-3 text-[10.5px]"
                            >
                              <span className="flex items-center gap-1.5 text-muted">
                                <span
                                  className="h-1.5 w-1.5 rounded-[1px]"
                                  style={{ backgroundColor: s.color }}
                                />
                                {s.label}
                              </span>
                              <span className="font-mono text-ink tnum">
                                {t[s.key]}
                              </span>
                            </p>
                          ))}
                          <p className="mt-1 flex items-center justify-between gap-3 border-t border-line pt-1 text-[10.5px]">
                            <span className="text-subtle">Total</span>
                            <span className="font-mono font-medium text-ink tnum">
                              {t.total}
                            </span>
                          </p>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="relative ml-9 mt-1.5 h-4">
            {data.ticks.map((tick) => (
              <span
                key={tick.label}
                className={cn(
                  "absolute top-0 text-[9.5px] text-subtle",
                  tick.index === 0
                    ? "translate-x-0"
                    : tick.index === totals.length - 1
                      ? "-translate-x-full"
                      : "-translate-x-1/2",
                )}
                style={{
                  left: `${(tick.index + 0.5) * slot}%`,
                }}
              >
                {tick.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
