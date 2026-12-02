"use client";

import { useState } from "react";
import Link from "next/link";
import { projects } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { StatusPill } from "@/components/ui/badge";
import { PanelHeader } from "@/components/ui/card";

type Filter = "all" | "running" | "at-risk" | "completed";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "running", label: "Running" },
  { id: "at-risk", label: "At Risk" },
  { id: "completed", label: "Completed" },
];

export function ProjectsTable() {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = {
    all: projects.length,
    running: projects.filter((p) => p.status === "running").length,
    "at-risk": projects.filter((p) => p.status === "at-risk").length,
    completed: projects.filter((p) => p.status === "completed").length,
  };

  const rows = projects.filter((p) => (filter === "all" ? true : p.status === filter));

  return (
    <section className="nf-card flex h-full flex-col">
      <PanelHeader
        icon="folder"
        title={`Projects (${projects.length})`}
        action={
          <Link href="/projects" className="nf-link">
            View All Projects →
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-1.5 px-5 pb-3">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "rounded-md border px-2 py-[3px] text-[11px] font-medium transition-colors",
              filter === f.id
                ? "border-brand/30 bg-brand-soft text-brand-strong"
                : "border-line bg-elevated/40 text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            {f.label}{" "}
            <span className="tnum text-subtle">{counts[f.id]}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-y border-line text-[10.5px] uppercase tracking-[0.06em] text-subtle">
              <th className="px-5 py-2 font-medium">Project</th>
              <th className="px-2 py-2 font-medium">Status</th>
              <th className="px-2 py-2 font-medium">Progress</th>
              <th className="hidden px-2 py-2 font-medium md:table-cell">Owner</th>
              <th className="hidden px-2 py-2 text-right font-medium lg:table-cell">
                Last Updated
              </th>
              <th className="w-8 px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr
                key={p.id}
                className="group border-b border-line/70 transition-colors last:border-0 hover:bg-elevated/40"
              >
                <td className="min-w-[168px] px-5 py-2.5">
                  <Link href={`/p/${p.slug}/overview`} className="block">
                    <span className="block whitespace-nowrap text-[12.5px] font-medium text-ink group-hover:text-brand-strong">
                      {p.name}
                    </span>
                    <span className="mt-0.5 block whitespace-nowrap font-mono text-[10px] text-subtle">
                      {p.meta}
                    </span>
                  </Link>
                </td>
                <td className="px-2 py-2.5">
                  <StatusPill status={p.status} />
                </td>
                <td className="px-2 py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="h-[4px] w-[54px] overflow-hidden rounded-full bg-elevated">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          p.status === "at-risk"
                            ? "bg-warn"
                            : p.status === "completed"
                              ? "bg-success"
                              : "bg-brand",
                        )}
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10.5px] text-muted tnum">
                      {p.progress}%
                    </span>
                  </div>
                </td>
                <td className="hidden px-2 py-2.5 md:table-cell">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-line bg-elevated text-[8.5px] font-semibold text-muted">
                      {p.owner.initials}
                    </span>
                    <span className="whitespace-nowrap text-[11.5px] text-muted">{p.owner.name}</span>
                  </div>
                </td>
                <td className="hidden px-2 py-2.5 text-right lg:table-cell">
                  <span className="font-mono text-[10.5px] text-subtle">{p.updated}</span>
                </td>
                <td className="px-2 py-2.5 text-right">
                  <button
                    className="rounded p-1 text-subtle opacity-0 transition-opacity hover:bg-overlay hover:text-ink group-hover:opacity-100"
                    aria-label={`More actions for ${p.name}`}
                  >
                    <span className="block leading-none">⋯</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1 py-10">
            <Icon name="folder" className="h-5 w-5 text-subtle/60" />
            <p className="text-[12.5px] font-medium text-ink">No projects in this view</p>
            <p className="text-[11.5px] text-subtle">Try a different filter.</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
