"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { statusMeta, type Build } from "./data";

export function RecentBuilds({
  builds,
  onOpen,
  onViewAll,
}: {
  builds: Build[];
  onOpen: (build: Build) => void;
  onViewAll: () => void;
}) {
  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="list" className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
          <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-ink">
            Recent Builds
          </h2>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-[10.5px] font-medium text-brand transition-colors hover:text-brand-strong"
        >
          View All
          <Icon name="arrow-right" className="h-3 w-3" />
        </button>
      </div>

      <div className="flex-1 overflow-x-auto border-t border-line">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-[9.5px] font-medium text-subtle">
              <th className="w-[70px] px-3 py-1.5 font-medium">Build ID</th>
              <th className="px-1.5 py-1.5 font-medium">Pipeline</th>
              <th className="w-[74px] px-1.5 py-1.5 font-medium">Status</th>
              <th className="w-[52px] whitespace-nowrap py-1.5 pl-1 pr-2 font-medium">Duration</th>
              <th className="w-[62px] py-1.5 pl-1 pr-2.5 text-right font-medium">Artifacts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {builds.slice(0, 5).map((build) => {
              const meta = statusMeta[build.status];
              return (
                <tr
                  key={build.id}
                  onClick={() => onOpen(build)}
                  className="cursor-pointer transition-colors hover:bg-elevated/25"
                >
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-[9px] font-medium text-ink">
                    {build.id}
                  </td>
                  <td className="truncate px-1.5 py-2 text-[9.5px] text-muted">
                    {build.pipeline}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2">
                    <Badge
                      tone={meta.tone}
                      className="gap-1 px-1.5 py-[2px] text-[9px]"
                    >
                      <Icon name={meta.icon} className="h-2.5 w-2.5" />
                      {meta.label}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-1 py-2 font-mono text-[9px] text-muted tnum">
                    {build.duration}
                  </td>
                  <td className="whitespace-nowrap py-2 pl-1 pr-2.5 text-right">
                    <span className="inline-flex items-center gap-1 text-[9px] text-muted tnum">
                      <Icon name="boxes" className="h-2.5 w-2.5 text-subtle" />
                      {build.artifacts}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
