import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export function RegisterCard({
  icon,
  title,
  subtitle,
  action,
  children,
  className,
  tone = "brand",
}: {
  icon: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  tone?: "brand" | "accent" | "success" | "warn";
}) {
  const toneClass = {
    brand: "border-brand/25 bg-brand-soft text-brand",
    accent: "border-accent/25 bg-accent/10 text-accent",
    success: "border-success/25 bg-success-soft text-success",
    warn: "border-warn/25 bg-warn-soft text-warn",
  }[tone];

  return (
    <section className={cn("nf-card min-w-0 p-4", className)}>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
            toneClass,
          )}
        >
          <Icon name={icon} className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold leading-tight tracking-[-0.015em] text-ink">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{subtitle}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function SideNote({
  icon = "info",
  title,
  children,
  tone = "brand",
}: {
  icon?: string;
  title: string;
  children: React.ReactNode;
  tone?: "brand" | "warn" | "success";
}) {
  const toneClass = {
    brand: "border-brand/25 bg-brand-soft text-brand",
    warn: "border-warn/25 bg-warn-soft text-warn",
    success: "border-success/25 bg-success-soft text-success",
  }[tone];

  return (
    <div className={cn("rounded-lg border px-3 py-2.5", toneClass)}>
      <p className="flex items-center gap-1.5 text-[11px] font-medium">
        <Icon name={icon} className="h-3.5 w-3.5" />
        {title}
      </p>
      <div className="mt-1 text-[10.5px] leading-relaxed text-muted">{children}</div>
    </div>
  );
}
