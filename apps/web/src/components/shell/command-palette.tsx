"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { allNav } from "./nav";
import { projects } from "@/lib/data";

type Item = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: string;
  href: string;
};

const actions: Item[] = [
  { id: "a1", group: "Actions", label: "Create new project", hint: "N", icon: "plus", href: "/projects/new" },
  { id: "a2", group: "Actions", label: "Review pending approvals", hint: "12 waiting", icon: "shield-check", href: "/approvals" },
  { id: "a3", group: "Actions", label: "Open agent registry", icon: "bot", href: "/agents" },
  { id: "a6", group: "Actions", label: "Browse agent templates", icon: "blocks", href: "/agents/templates" },
  { id: "a5", group: "Actions", label: "Register a new agent", icon: "plus", href: "/agents/register" },
  { id: "a4", group: "Actions", label: "View AI cost report", icon: "circle-dollar", href: "/reports" },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<Item[]>(() => {
    const nav: Item[] = allNav.map((n) => ({
      id: `n-${n.href}`,
      group: "Navigate",
      label: n.label,
      hint: n.description,
      icon: n.icon,
      href: n.href,
    }));
    const projs: Item[] = projects.map((p) => ({
      id: `p-${p.id}`,
      group: "Projects",
      label: p.name,
      hint: p.meta,
      icon: "folder",
      href: `/p/${p.slug}/overview`,
    }));
    return [...nav, ...projs, ...actions];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        (i.hint ?? "").toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  function go(item: Item | undefined) {
    if (!item) return;
    onClose();
    router.push(item.href);
  }

  if (!open) return null;

  const groups = results.reduce<Record<string, Item[]>>((acc, item) => {
    acc[item.group] = acc[item.group] ?? [];
    acc[item.group].push(item);
    return acc;
  }, {});

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div className="w-full max-w-[620px] overflow-hidden rounded-xl border border-line-strong bg-overlay shadow-pop animate-fade-up">
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <Icon name="search" className="h-4 w-4 text-subtle" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              }
              if (e.key === "Enter") {
                e.preventDefault();
                go(results[active]);
              }
            }}
            placeholder="Search projects, requirements, runs, actions…"
            className="h-12 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-subtle"
            aria-label="Search"
          />
          <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-subtle">
            ESC
          </kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-3 py-10 text-center">
              <p className="text-[13px] font-medium text-ink">No matches</p>
              <p className="mt-1 text-[12px] text-subtle">
                Try a project name, requirement ID, or action.
              </p>
            </div>
          ) : (
            Object.entries(groups).map(([group, groupItems]) => (
              <div key={group} className="mb-1">
                <p className="px-2 py-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-subtle">
                  {group}
                </p>
                {groupItems.map((item) => {
                  const index = results.indexOf(item);
                  const isActive = index === active;
                  return (
                    <button
                      key={item.id}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => go(item)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors",
                        isActive ? "bg-brand-soft" : "hover:bg-elevated",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border",
                          isActive
                            ? "border-brand/30 text-brand"
                            : "border-line text-subtle",
                        )}
                      >
                        <Icon name={item.icon} className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink">
                          {item.label}
                        </span>
                        {item.hint ? (
                          <span className="block truncate text-[11.5px] text-subtle">
                            {item.hint}
                          </span>
                        ) : null}
                      </span>
                      {isActive ? (
                        <kbd className="rounded border border-line bg-overlay px-1.5 py-0.5 font-mono text-[10px] text-subtle">
                          ↵
                        </kbd>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface/60 px-4 py-2">
          <div className="flex items-center gap-3 text-[11px] text-subtle">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-line px-1 font-mono text-[10px]">↑</kbd>
              <kbd className="rounded border border-line px-1 font-mono text-[10px]">↓</kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-line px-1 font-mono text-[10px]">↵</kbd>
              open
            </span>
          </div>
          <span className="text-[11px] text-subtle">NexForge AI</span>
        </div>
      </div>
    </div>
  );
}
