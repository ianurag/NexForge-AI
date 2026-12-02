import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div className="border-l-2 border-brand pl-3.5">
        <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.025em] text-ink">
          {title}
        </h1>
        <p className="mt-1 max-w-[640px] text-[13px] leading-relaxed text-muted">
          {subtitle}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {actions ?? (
          <>
            <Link href="/projects/new">
              <Button variant="primary" size="md">
                <Icon name="plus" className="h-3.5 w-3.5" />
                Create Project
              </Button>
            </Link>
            <Button size="md">
              <Icon name="play" className="h-3.5 w-3.5" />
              Start Run
            </Button>
            <Button size="md">
              <Icon name="settings" className="h-3.5 w-3.5" />
              Configure Agents
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
