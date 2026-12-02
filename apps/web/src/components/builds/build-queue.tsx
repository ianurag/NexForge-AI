"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { statusMeta, type Build } from "./data";

export function BuildQueueTable({
  builds,
  search,
  onSearch,
  selectedId,
  onSelect,
  onAction,
}: {
  builds: Build[];
  search: string;
  onSearch: (value: string) => void;
  selectedId: string;
  onSelect: (build: Build) => void;
  onAction: (build: Build) => void;
}) {
  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 pb-2.5 pt-3.5">
        <div className="flex items-start gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/25 bg-brand-soft text-brand">
            <Icon name="list" className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
              Build Queue
              <span className="ml-1 text-[12px] font-medium text-subtle tnum">
                ({builds.length})
              </span>
            </h2>
            <p className="mt-0.5 text-[11px] text-muted">
              Live queue across every pipeline
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative min-w-[140px] flex-1">
            <Icon
              name="search"
              className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
            />
            <input
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search builds…"
              aria-label="Search builds"
              className="h-7 w-full rounded-lg border border-line bg-elevated/60 pl-7 pr-6 text-[11px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
            />
            {search ? (
              <button
                type="button"
                onClick={() => onSearch("")}
                aria-label="Clear build search"
                className="absolute right-1 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded text-subtle transition-colors hover:bg-overlay hover:text-ink"
              >
                <Icon name="x" className="h-2.5 w-2.5" />
              </button>
            ) : null}
          </div>
          <button
            type="button"
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-line bg-elevated/60 px-2 text-[11px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <Icon name="filter" className="h-3 w-3" />
            Filter
            <Icon name="chevron-down" className="h-3 w-3" />
          </button>
          <button
            type="button"
            aria-label="List view"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-overlay text-ink"
          >
            <Icon name="list" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="min-w-0 flex-1 overflow-x-auto border-t border-line">
        <ul className="divide-y divide-line md:hidden">
          {builds.map((build, index) => {
            const meta = statusMeta[build.status];
            const active = build.id === selectedId;
            return (
              <li key={build.id}>
                <button
                  type="button"
                  onClick={() => onSelect(build)}
                  className={cn(
                    "flex w-full items-start gap-2 px-3 py-2.5 text-left transition-colors",
                    active ? "bg-brand-soft" : "hover:bg-elevated/25",
                  )}
                >
                  <span className="w-3 shrink-0 pt-0.5 font-mono text-[9.5px] text-subtle">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[10px] font-medium text-ink">
                        {build.id}
                      </span>
                      <Badge
                        tone={meta.tone}
                        dot
                        className="shrink-0 gap-1 px-1.5 py-[2px] text-[9px]"
                      >
                        {meta.label}
                      </Badge>
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted">
                      {build.pipeline}
                    </span>
                    <span className="mt-1 flex items-center gap-2 text-[9px] text-subtle">
                      <span className="inline-flex min-w-0 items-center gap-1 font-mono">
                        <Icon name="git-branch" className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{build.branch}</span>
                      </span>
                      <span aria-hidden>·</span>
                      <span className="shrink-0 tnum">{build.duration}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <table className="hidden w-full min-w-[640px] table-fixed border-collapse text-left md:table">
          <thead>
            <tr className="border-b border-line bg-elevated/20 text-[9.5px] font-medium text-subtle">
              <th className="w-11 px-3 py-2 font-medium">#</th>
              <th className="w-[64px] px-1 py-2 font-medium">Build</th>
              <th className="min-w-[130px] px-1.5 py-2 font-medium">Pipeline</th>
              <th className="w-[112px] px-1.5 py-2 font-medium">Branch</th>
              <th className="w-[88px] px-1.5 py-2 font-medium">Triggered By</th>
              <th className="w-[82px] px-1.5 py-2 font-medium">Status</th>
              <th className="w-[66px] px-1.5 py-2 font-medium">Duration</th>
              <th className="w-[96px] px-1.5 py-2 font-medium">Started At</th>
              <th className="w-9 px-1 py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {builds.map((build, index) => {
              const meta = statusMeta[build.status];
              const active = build.id === selectedId;

              return (
                <tr
                  key={build.id}
                  onClick={() => onSelect(build)}
                  className={cn(
                    "cursor-pointer transition-colors",
                    active ? "bg-brand-soft" : "hover:bg-elevated/25",
                  )}
                >
                  <td className="px-3 py-2 font-mono text-[9.5px] text-subtle tnum">
                    {index + 1}
                  </td>
                  <td className="whitespace-nowrap px-1 py-2 font-mono text-[9.5px] text-muted">
                    {build.id}
                  </td>
                  <td className="truncate px-1.5 py-2 text-[10.5px] text-ink">
                    {build.pipeline}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2">
                    <span className="inline-flex max-w-full items-center gap-1 truncate font-mono text-[9.5px] text-muted">
                      <Icon name="git-branch" className="h-2.5 w-2.5 shrink-0 text-subtle" />
                      <span className="truncate">{build.branch}</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-line bg-elevated text-[8px] font-semibold text-muted"
                        title={build.trigger.name}
                      >
                        {build.trigger.initials}
                      </span>
                      <span className="truncate text-[10px] text-muted">
                        {build.trigger.name}
                      </span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2">
                    <Badge
                      tone={meta.tone}
                      dot
                      className="gap-1 px-1.5 py-[2px] text-[9px]"
                    >
                      {meta.label}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2 font-mono text-[9.5px] text-muted tnum">
                    {build.duration}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2 text-[9.5px] text-subtle">
                    {build.started}
                  </td>
                  <td className="px-1 py-2 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onAction(build);
                      }}
                      aria-label={`Actions for ${build.id}`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded text-subtle transition-colors hover:bg-overlay hover:text-ink"
                    >
                      <Icon name="ellipsis" className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {builds.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 px-5 py-10 text-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-elevated text-subtle">
              <Icon name="search" className="h-4 w-4" />
            </span>
            <p className="text-[12px] font-medium text-ink">No builds match that search</p>
            <p className="text-[10.5px] text-muted">Try a build ID, pipeline or branch.</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
