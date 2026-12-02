import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";

export function SurfacePlaceholder({
  icon,
  title,
  description,
  bullets,
  note,
  badge,
}: {
  icon: string;
  title: string;
  description: string;
  bullets: string[];
  note?: string;
  badge?: { label: string; tone: "brand" | "warn" | "success" | "neutral" };
}) {
  return (
    <div className="nf-card relative overflow-hidden">
      <div className="nf-bg-grid absolute inset-0 opacity-60" aria-hidden />
      <div className="relative flex flex-col items-center px-6 py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand/25 bg-brand-soft text-brand">
          <Icon name={icon} className="h-5 w-5" />
        </span>

        <div className="mt-4 flex items-center gap-2">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-ink">{title}</h2>
          {badge ? <Badge tone={badge.tone}>{badge.label}</Badge> : null}
        </div>

        <p className="mt-1.5 max-w-[520px] text-[13px] leading-relaxed text-muted">
          {description}
        </p>

        <div className="mt-6 grid w-full max-w-[680px] gap-2 sm:grid-cols-2">
          {bullets.map((b) => (
            <div
              key={b}
              className="flex items-start gap-2 rounded-lg border border-line bg-elevated/40 px-3 py-2.5 text-left"
            >
              <span className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand/70" />
              <span className="text-[12px] leading-snug text-muted">{b}</span>
            </div>
          ))}
        </div>

        {note ? (
          <p className="mt-6 max-w-[560px] font-mono text-[10.5px] leading-relaxed text-subtle">
            {note}
          </p>
        ) : null}
      </div>
    </div>
  );
}
