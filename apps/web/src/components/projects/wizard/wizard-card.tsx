import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export function WizardCard({
  icon,
  title,
  subtitle,
  action,
  className,
  children,
}: {
  icon: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("nf-card", className)}>
      <header className="flex items-start gap-3 px-5 pb-4 pt-4">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
          <Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[14.5px] font-semibold leading-tight tracking-[-0.01em] text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{subtitle}</p>
        </div>
        {action ? <div className="shrink-0 pt-0.5">{action}</div> : null}
      </header>
      <div className="px-5 pb-5">{children}</div>
    </section>
  );
}
