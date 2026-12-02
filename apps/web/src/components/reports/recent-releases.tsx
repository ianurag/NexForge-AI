"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import type { Release } from "./data";

const envTone: Record<Release["environment"], string> = {
  Production: "border-brand/25 bg-brand-soft text-brand",
  Staging: "border-accent/25 bg-accent/10 text-accent",
  Development: "border-line bg-elevated text-muted",
};

const statusMeta = {
  successful: { tone: "success" as const, label: "Successful", icon: "check-circle" },
  failed: { tone: "danger" as const, label: "Failed", icon: "x" },
  "in-progress": { tone: "brand" as const, label: "In progress", icon: "loader" },
};

export function RecentReleases({
  releases,
  onViewAll,
  onOpen,
}: {
  releases: Release[];
  onViewAll: () => void;
  onOpen: (release: Release) => void;
}) {
  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
            <Icon name="clipboard-check" className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-[13px] font-semibold text-ink">Recent Releases</h2>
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

      <div className="min-w-0 flex-1 overflow-x-auto border-t border-line">
        <table className="w-full min-w-[560px] table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-[9.5px] font-medium text-subtle">
              <th className="w-[70px] py-1.5 pl-4 pr-1 font-medium">Release</th>
              <th className="w-[62px] px-1 py-1.5 font-medium">Version</th>
              <th className="min-w-[140px] px-1.5 py-1.5 font-medium">Scope</th>
              <th className="w-[92px] px-1 py-1.5 font-medium">Environment</th>
              <th className="w-[104px] px-1 py-1.5 font-medium">Status</th>
              <th className="w-[112px] px-1 py-1.5 font-medium">Deployed At</th>
              <th className="w-[56px] py-1.5 pl-1 pr-4 text-right font-medium">Cost</th>
              <th className="w-7 py-1.5 pr-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {releases.map((release) => {
              const meta = statusMeta[release.status];
              return (
                <tr key={release.id} className="transition-colors hover:bg-elevated/25">
                  <td className="whitespace-nowrap py-2 pl-4 pr-1 font-mono text-[9.5px] font-medium text-ink">
                    {release.id}
                  </td>
                  <td className="whitespace-nowrap px-1 py-2 font-mono text-[9.5px] text-muted">
                    {release.version}
                  </td>
                  <td className="truncate px-1.5 py-2 text-[10px] text-muted">
                    {release.scope}
                  </td>
                  <td className="px-1 py-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-md border px-1.5 py-[2px] text-[9px] font-medium",
                        envTone[release.environment],
                      )}
                    >
                      {release.environment}
                    </span>
                  </td>
                  <td className="px-1 py-2">
                    <Badge
                      tone={meta.tone}
                      className="gap-1 px-1.5 py-[2px] text-[9px]"
                    >
                      <Icon
                        name={meta.icon}
                        className={cn(
                          "h-2.5 w-2.5",
                          release.status === "in-progress" && "animate-spin",
                        )}
                      />
                      {meta.label}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-1 py-2 text-[9.5px] text-subtle">
                    {release.deployedAt}
                  </td>
                  <td className="whitespace-nowrap py-2 pl-1 pr-4 text-right font-mono text-[9.5px] text-ink tnum">
                    ${release.cost}
                  </td>
                  <td className="py-2 pr-2 text-right">
                    <button
                      type="button"
                      onClick={() => onOpen(release)}
                      aria-label={`Actions for ${release.id}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-subtle transition-colors hover:bg-overlay hover:text-ink"
                    >
                      <Icon name="ellipsis" className="h-3.5 w-3.5" />
                    </button>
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
