"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { projectStages } from "@/lib/project-stages";

export function ProjectTabs({
  projectId,
  unlockedThrough,
}: {
  projectId: string;
  /** index into projectStages that is currently reachable */
  unlockedThrough: number;
}) {
  const pathname = usePathname();

  return (
    <div className="no-scrollbar -mb-px flex items-center gap-0.5 overflow-x-auto">
      {projectStages.map((stage, index) => {
        const href = `/p/${projectId}/${stage.slug}`;
        const active = pathname === href;
        const locked = index > unlockedThrough;

        return (
          <Link
            key={stage.slug}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-2 text-[12px] font-medium transition-colors",
              active
                ? "border-brand text-ink"
                : locked
                  ? "border-transparent text-subtle/70 hover:text-muted"
                  : "border-transparent text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            <Icon
              name={stage.icon}
              className={cn(
                "h-3.5 w-3.5",
                active ? "text-brand" : locked ? "text-subtle/50" : "text-subtle",
              )}
            />
            {stage.label}
            {locked ? (
              <Icon name="lock" className="h-2.5 w-2.5 text-subtle/50" />
            ) : "gate" in stage && stage.gate ? (
              <span className="rounded border border-line px-1 font-mono text-[9px] leading-[14px] text-subtle">
                {stage.gate}
              </span>
            ) : null}
          </Link>
        );
      })}

      <Link
        href={`/p/${projectId}/settings`}
        className={cn(
          "ml-auto hidden shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2.5 py-2 text-[12px] font-medium text-muted transition-colors hover:text-ink sm:flex",
          pathname === `/p/${projectId}/settings` && "border-brand text-ink",
        )}
      >
        <Icon name="settings" className="h-3.5 w-3.5 text-subtle" />
        Settings
      </Link>
    </div>
  );
}
