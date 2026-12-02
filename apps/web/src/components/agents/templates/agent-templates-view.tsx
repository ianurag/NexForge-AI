"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/workflows/dialog";
import { FilterSelect } from "@/components/workflows/filter-select";
import {
  agentTemplates,
  templateAgentTypes,
  templateCategories,
  templatePhases,
  type AgentCategory,
  type AgentTemplate,
  type AgentType,
  type SdlcPhase,
} from "../template-data";

type Tab = "all" | "category" | "phase" | "custom";
type Sort = "most-used" | "az" | "type";

const tabs: { id: Tab; label: string }[] = [
  { id: "all", label: "All Templates" },
  { id: "category", label: "By Category" },
  { id: "phase", label: "By SDLC Phase" },
  { id: "custom", label: "Custom Templates" },
];

const sortOptions = [
  { value: "most-used", label: "Most Used" },
  { value: "az", label: "Name (A–Z)" },
  { value: "type", label: "Agent type" },
];

export function AgentTemplatesView() {
  const [tab, setTab] = useState<Tab>("all");
  const [categories, setCategories] = useState<AgentCategory[]>([]);
  const [types, setTypes] = useState<AgentType[]>([]);
  const [phases, setPhases] = useState<SdlcPhase[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>("most-used");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [favorites, setFavorites] = useState<string[]>([
    "frontend-development",
  ]);
  const [detail, setDetail] = useState<AgentTemplate | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeFilters = categories.length + types.length + phases.length;

  function toggle<T>(list: T[], value: T): T[] {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  }

  function clearAll() {
    setCategories([]);
    setTypes([]);
    setPhases([]);
    setSearch("");
  }

  function toggleFavorite(id: string) {
    setFavorites((prev) => toggle(prev, id));
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = agentTemplates.filter((template) => {
      if (tab === "custom" && !template.custom) return false;
      if (categories.length && !categories.includes(template.category)) return false;
      if (types.length && !types.includes(template.agentType)) return false;
      if (phases.length && !phases.includes(template.sdlcPhase)) return false;
      if (
        query &&
        !template.name.toLowerCase().includes(query) &&
        !template.description.toLowerCase().includes(query) &&
        !template.tags.join(" ").toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "az") return a.name.localeCompare(b.name);
      if (sort === "type") return a.agentType.localeCompare(b.agentType);
      return b.uses - a.uses;
    });
  }, [tab, categories, types, phases, search, sort]);

  const grouped = useMemo(() => {
    if (tab !== "category" && tab !== "phase") return null;
    const key = tab === "category" ? "category" : "sdlcPhase";
    const order: string[] =
      tab === "category" ? templateCategories : templatePhases;
    const groups = new Map<string, AgentTemplate[]>();
    filtered.forEach((template) => {
      const value = template[key];
      groups.set(value, [...(groups.get(value) ?? []), template]);
    });
    return [...groups.entries()].sort(
      (a, b) => order.indexOf(a[0]) - order.indexOf(b[0]),
    );
  }, [filtered, tab]);


  return (
    <>
      <nav
        className="mb-3 flex items-center gap-1.5 text-[11.5px] text-subtle"
        aria-label="Breadcrumb"
      >
        <Link href="/agents" className="transition-colors hover:text-ink">
          Agents
        </Link>
        <Icon name="chevron-right" className="h-3 w-3" />
        <span className="text-muted">Agent Templates</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[23px] font-semibold leading-tight tracking-[-0.03em] text-ink">
            Agent Templates
          </h1>
          <p className="mt-1 max-w-[720px] text-[12.5px] leading-relaxed text-muted">
            Pre-configured agent blueprints to quickly create specialized agents.
            Choose a template and customize it to your needs.
          </p>
        </div>
        <Link
          href="/agents/register"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-[12.5px] font-medium text-white shadow-[0_1px_0_rgba(255,255,255,0.18)_inset,0_6px_16px_-8px_var(--nf-brand)] transition-colors hover:bg-brand-strong"
        >
          <Icon name="plus" className="h-3.5 w-3.5" />
          Register Agent
        </Link>
      </div>

      <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto border-b border-line pb-0">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={active}
              className={cn(
                "relative flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-[12px] font-medium transition-colors",
                active
                  ? "border-brand bg-brand-soft/60 text-ink"
                  : "border-transparent text-muted hover:bg-elevated/40 hover:text-ink",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[224px_minmax(0,1fr)]">
        <aside
          className={cn(
            "nf-card h-fit p-3.5 lg:sticky lg:top-4",
            filtersOpen
              ? "block max-h-[62vh] overflow-y-auto lg:max-h-none lg:overflow-visible"
              : "hidden lg:block",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[12.5px] font-semibold text-ink">Filters</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearAll}
                disabled={activeFilters === 0 && !search}
                className="text-[10.5px] font-medium text-brand transition-colors hover:text-brand-strong disabled:pointer-events-none disabled:opacity-40"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-5 w-5 items-center justify-center rounded text-subtle transition-colors hover:bg-elevated hover:text-ink lg:hidden"
              >
                <Icon name="x" className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <FilterGroup title="Category">
            {templateCategories.map((category) => (
              <FilterCheck
                key={category}
                label={category}
                count={agentTemplates.filter((t) => t.category === category).length}
                checked={categories.includes(category)}
                onChange={() => setCategories((prev) => toggle(prev, category))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Agent Type">
            {templateAgentTypes.map((type) => (
              <FilterCheck
                key={type}
                label={type}
                count={agentTemplates.filter((t) => t.agentType === type).length}
                checked={types.includes(type)}
                onChange={() => setTypes((prev) => toggle(prev, type))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="SDLC Phase" last>
            {templatePhases.map((phase) => (
              <FilterCheck
                key={phase}
                label={phase}
                count={agentTemplates.filter((t) => t.sdlcPhase === phase).length}
                checked={phases.includes(phase)}
                onChange={() => setPhases((prev) => toggle(prev, phase))}
              />
            ))}
          </FilterGroup>

          <div className="mt-3 rounded-lg border border-line bg-elevated/30 px-2.5 py-2">
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-ink">
              <Icon name="info" className="h-3 w-3 text-brand" />
              20 SDLC blueprints
            </p>
            <p className="mt-0.5 text-[9.5px] leading-relaxed text-subtle">
              Plus a blank template. Each one maps to a stage in the NexForge
              delivery pipeline.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((value) => !value)}
              aria-expanded={filtersOpen}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-elevated/60 px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink lg:hidden"
            >
              <Icon name="filter" className="h-3.5 w-3.5" />
              Filters
              {activeFilters > 0 ? (
                <span className="rounded-full bg-brand px-1 text-[9px] leading-[14px] text-white tnum">
                  {activeFilters}
                </span>
              ) : null}
            </button>

            <div className="relative min-w-[180px] flex-1">
              <Icon
                name="search"
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search templates…"
                aria-label="Search templates"
                className="h-9 w-full rounded-lg border border-line bg-elevated/60 pl-8 pr-8 text-[12px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-subtle transition-colors hover:bg-overlay hover:text-ink"
                >
                  <Icon name="x" className="h-3 w-3" />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="hidden text-[10.5px] text-subtle sm:block">
                Sort by:
              </span>
              <FilterSelect
                value={sort}
                onChange={(value) => setSort(value as Sort)}
                options={sortOptions}
                ariaLabel="Sort templates"
                size="md"
                className="w-[136px]"
              />
            </div>

            <div className="flex items-center rounded-lg border border-line bg-elevated/50 p-0.5">
              {(
                [
                  { id: "grid" as const, icon: "grid", label: "Grid view" },
                  { id: "list" as const, icon: "list", label: "List view" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setView(option.id)}
                  aria-label={option.label}
                  aria-pressed={view === option.id}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-[6px] transition-colors",
                    view === option.id
                      ? "bg-overlay text-ink shadow-sm"
                      : "text-subtle hover:text-ink",
                  )}
                >
                  <Icon name={option.icon} className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10.5px] text-subtle">
              Showing <span className="text-muted tnum">{filtered.length}</span> of{" "}
              <span className="text-muted tnum">
                {agentTemplates.length}
              </span>{" "}
              templates
              {activeFilters > 0 ? (
                <span className="ml-1.5 text-brand">
                  · {activeFilters} filter{activeFilters === 1 ? "" : "s"} active
                </span>
              ) : null}
            </p>
            {favorites.length ? (
              <p className="flex items-center gap-1 text-[10px] text-subtle">
                <Icon name="star" className="h-3 w-3 text-warn" />
                {favorites.length} starred
              </p>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="nf-card mt-2.5 flex flex-col items-center justify-center gap-2 px-5 py-14 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-elevated text-subtle">
                <Icon name="search" className="h-4 w-4" />
              </span>
              <p className="text-[12.5px] font-medium text-ink">
                No templates match those filters
              </p>
              <p className="max-w-[300px] text-[11px] text-muted">
                Try another search term, or clear the category and phase filters.
              </p>
              <Button size="sm" className="mt-1" onClick={clearAll}>
                Clear filters
              </Button>
            </div>
          ) : grouped ? (
            <div className="mt-2.5 space-y-4">
              {grouped.map(([group, items]) => (
                <section key={group}>
                  <div className="mb-1.5 flex items-center gap-2">
                    <h2 className="text-[11.5px] font-semibold text-ink">
                      {group}
                    </h2>
                    <span className="rounded-full bg-elevated px-1.5 text-[9.5px] leading-[15px] text-subtle tnum">
                      {items.length}
                    </span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                  <TemplateGrid
                    templates={items}
                    view={view}
                    favorites={favorites}
                    onFavorite={toggleFavorite}
                    onDetails={setDetail}
                  />
                </section>
              ))}
            </div>
          ) : (
            <div className="mt-2.5">
              <TemplateGrid
                templates={filtered}
                view={view}
                favorites={favorites}
                onFavorite={toggleFavorite}
                onDetails={setDetail}
              />
            </div>
          )}

          <div className="nf-card mt-3 flex flex-wrap items-center justify-between gap-3 p-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                <Icon name="sparkles" className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[12px] font-medium text-ink">
                  Need a template that isn&apos;t here?
                </p>
                <p className="text-[10.5px] text-subtle">
                  Start from the blank template and compose the role yourself.
                </p>
              </div>
            </div>
            <Link
              href="/agents/register?template=custom"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-elevated px-3 text-[11.5px] font-medium text-ink transition-colors hover:bg-overlay"
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
              Start from blank
            </Link>
          </div>
        </div>
      </div>

      <TemplateDetail
        template={detail}
        favorite={detail ? favorites.includes(detail.id) : false}
        onFavorite={() => detail && toggleFavorite(detail.id)}
        onClose={() => setDetail(null)}
      />
    </>
  );
}

function FilterGroup({
  title,
  children,
  last,
}: {
  title: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <fieldset
      className={cn(
        "mt-3 space-y-1 pt-3",
        !last && "border-b border-line pb-3",
      )}
    >
      <legend className="mb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-subtle">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function FilterCheck({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded px-0.5 py-0.5 text-[11px] text-muted transition-colors hover:text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-3.5 w-3.5 accent-brand"
      />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="shrink-0 font-mono text-[9.5px] text-subtle tnum">
        ({count})
      </span>
    </label>
  );
}

function TemplateGrid({
  templates,
  view,
  favorites,
  onFavorite,
  onDetails,
}: {
  templates: AgentTemplate[];
  view: "grid" | "list";
  favorites: string[];
  onFavorite: (id: string) => void;
  onDetails: (template: AgentTemplate) => void;
}) {
  if (view === "list") {
    return (
      <div className="nf-card divide-y divide-line overflow-hidden">
        {templates.map((template) => (
          <TemplateRow
            key={template.id}
            template={template}
            favorite={favorites.includes(template.id)}
            onFavorite={() => onFavorite(template.id)}
            onDetails={() => onDetails(template)}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-2.5 sm:grid-cols-2 min-[1440px]:grid-cols-3">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          favorite={favorites.includes(template.id)}
          onFavorite={() => onFavorite(template.id)}
          onDetails={() => onDetails(template)}
        />
      ))}
    </div>
  );
}

function TemplateCard({
  template,
  favorite,
  onFavorite,
  onDetails,
}: {
  template: AgentTemplate;
  favorite: boolean;
  onFavorite: () => void;
  onDetails: () => void;
}) {
  return (
    <article className="nf-card group flex min-w-0 flex-col p-3.5 transition-colors hover:border-brand/35">
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
          <Icon name={template.icon} className="h-[17px] w-[17px]" strokeWidth={1.7} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[12.5px] font-semibold leading-snug text-ink">
            {template.name}
          </h3>
          <p className="mt-0.5 truncate text-[10px] text-subtle">
            {template.category}
          </p>
        </div>
        <button
          type="button"
          onClick={onFavorite}
          aria-pressed={favorite}
          aria-label={`${favorite ? "Unstar" : "Star"} ${template.name}`}
          className={cn(
            "flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-overlay",
            favorite ? "text-warn" : "text-subtle hover:text-muted",
          )}
        >
          <Icon
            name="star"
            className={cn("h-3.5 w-3.5", favorite && "fill-current")}
          />
        </button>
      </div>

      <p className="mt-2 line-clamp-2 flex-1 text-[10.5px] leading-relaxed text-muted">
        {template.description}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="rounded-md border border-line bg-elevated/60 px-1.5 py-0.5 text-[9.5px] text-muted">
          {template.agentType}
        </span>
        {template.usage ? (
          <span
            className={cn(
              "rounded-md border px-1.5 py-0.5 text-[9.5px] font-medium",
              template.usage === "High Usage"
                ? "border-success/25 bg-success-soft text-success"
                : template.usage === "Recommended"
                  ? "border-brand/25 bg-brand-soft text-brand"
                  : "border-info/25 bg-info-soft text-info",
            )}
          >
            {template.usage}
          </span>
        ) : (
          <span className="rounded-md border border-line px-1.5 py-0.5 text-[9.5px] text-subtle">
            {template.sdlcPhase}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onDetails}
          className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-line bg-elevated/50 text-[10.5px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
        >
          <Icon name="eye" className="h-3 w-3" />
          View Details
        </button>
        <Link
          href={`/agents/register?template=${template.id}`}
          className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md border border-brand/30 bg-brand-soft text-[10.5px] font-medium text-brand transition-colors hover:bg-brand/15"
        >
          <Icon name="copy" className="h-3 w-3" />
          Use Template
        </Link>
      </div>
    </article>
  );
}

function TemplateRow({
  template,
  favorite,
  onFavorite,
  onDetails,
}: {
  template: AgentTemplate;
  favorite: boolean;
  onFavorite: () => void;
  onDetails: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-elevated/25">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
        <Icon name={template.icon} className="h-4 w-4" strokeWidth={1.7} />
      </span>

      <div className="min-w-[180px] flex-1">
        <div className="flex items-center gap-1.5">
          <h3 className="truncate text-[12px] font-medium text-ink">
            {template.name}
          </h3>
          {template.usage ? (
            <span className="shrink-0 rounded border border-line bg-elevated px-1 py-0.5 text-[9px] text-subtle">
              {template.usage}
            </span>
          ) : null}
        </div>
        <p className="truncate text-[10px] text-subtle">{template.description}</p>
      </div>

      <span className="hidden shrink-0 rounded-md border border-line bg-elevated/60 px-1.5 py-0.5 text-[9.5px] text-muted md:inline">
        {template.category}
      </span>
      <span className="hidden shrink-0 rounded-md border border-line bg-elevated/60 px-1.5 py-0.5 text-[9.5px] text-muted lg:inline">
        {template.sdlcPhase}
      </span>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onFavorite}
          aria-pressed={favorite}
          aria-label={`${favorite ? "Unstar" : "Star"} ${template.name}`}
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-overlay",
            favorite ? "text-warn" : "text-subtle hover:text-muted",
          )}
        >
          <Icon name="star" className={cn("h-3.5 w-3.5", favorite && "fill-current")} />
        </button>
        <button
          type="button"
          onClick={onDetails}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-elevated/50 px-2 text-[10.5px] font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
        >
          <Icon name="eye" className="h-3 w-3" />
          View
        </button>
        <Link
          href={`/agents/register?template=${template.id}`}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-brand/30 bg-brand-soft px-2 text-[10.5px] font-medium text-brand transition-colors hover:bg-brand/15"
        >
          <Icon name="copy" className="h-3 w-3" />
          Use
        </Link>
      </div>
    </div>
  );
}

function TemplateDetail({
  template,
  favorite,
  onFavorite,
  onClose,
}: {
  template: AgentTemplate | null;
  favorite: boolean;
  onFavorite: () => void;
  onClose: () => void;
}) {
  if (!template) return null;

  return (
    <Dialog
      open
      onClose={onClose}
      title={template.name}
      subtitle={template.category}
      width={600}
      footer={
        <>
          <Button size="md" onClick={onFavorite}>
            <Icon
              name="star"
              className={cn("h-3.5 w-3.5", favorite && "fill-current text-warn")}
            />
            {favorite ? "Starred" : "Star template"}
          </Button>
          <Link
            href={`/agents/register?template=${template.id}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-[12.5px] font-medium text-white transition-colors hover:bg-brand-strong"
          >
            <Icon name="plus" className="h-3.5 w-3.5" />
            Use this template
          </Link>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex items-start gap-2.5 rounded-lg border border-line bg-elevated/30 px-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft text-brand">
            <Icon name={template.icon} className="h-[17px] w-[17px]" />
          </span>
          <p className="text-[11.5px] leading-relaxed text-muted">
            {template.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            ["Agent type", template.agentType],
            ["SDLC phase", template.sdlcPhase],
            ["Persona", template.persona],
            ["Response style", template.responseStyle],
            ["Default model", template.model],
            [
              "Tools",
              `${template.tools.length} enabled · ${template.knowledge.length} sources`,
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border border-line bg-elevated/40 px-2.5 py-2"
            >
              <p className="text-[9px] uppercase tracking-wide text-subtle">{label}</p>
              <p className="mt-0.5 truncate text-[11px] font-medium capitalize text-ink">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div>
          <p className="nf-eyebrow">System prompt</p>
          <p className="mt-1 max-h-[112px] overflow-y-auto rounded-lg border border-line bg-elevated/30 px-3 py-2 text-[10.5px] leading-relaxed text-muted">
            {template.prompt}
          </p>
        </div>

        <div className="flex flex-wrap gap-1">
          {template.tags.map((tag) => (
            <Badge key={tag} tone="neutral" className="rounded-md px-1.5 py-[2px] text-[9.5px]">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
