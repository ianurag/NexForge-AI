"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/workflows/filter-select";
import {
  assignees,
  type Requirement,
  type RequirementPriority,
  type RequirementStatus,
  type RequirementType,
} from "./data";

export type RequirementTab =
  | "all"
  | "functional"
  | "non-functional"
  | "constraints"
  | "open";

export type RequirementFilters = {
  type: string;
  priority: string;
  status: string;
  assignee: string;
};

export type BulkAction = "approve" | "review" | "assign" | "export" | "delete";

const typeDot: Record<RequirementType, string> = {
  Functional: "bg-brand",
  "Non-Functional": "bg-accent",
  Constraint: "bg-warn",
  Business: "bg-subtle",
};

const priorityClass: Record<RequirementPriority, string> = {
  High: "border-danger/25 bg-danger-soft text-danger",
  Medium: "border-warn/25 bg-warn-soft text-warn",
  Low: "border-line bg-elevated text-muted",
};

const statusTone: Record<
  RequirementStatus,
  "success" | "warn" | "info" | "danger"
> = {
  Approved: "success",
  "In Review": "warn",
  Open: "info",
  "With Conflicts": "danger",
};

const tabs: { id: RequirementTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "functional", label: "Functional" },
  { id: "non-functional", label: "Non-Functional" },
  { id: "constraints", label: "Constraints" },
  { id: "open", label: "Open" },
];

const typeOptions = [
  { value: "all", label: "All types" },
  { value: "Functional", label: "Functional" },
  { value: "Non-Functional", label: "Non-Functional" },
  { value: "Constraint", label: "Constraint" },
  { value: "Business", label: "Business" },
];

const priorityOptions = [
  { value: "all", label: "All priorities" },
  { value: "High", label: "High" },
  { value: "Medium", label: "Medium" },
  { value: "Low", label: "Low" },
];

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "Approved", label: "Approved" },
  { value: "In Review", label: "In Review" },
  { value: "Open", label: "Open" },
  { value: "With Conflicts", label: "With Conflicts" },
];

const bulkItems: { id: BulkAction; label: string; icon: string; danger?: boolean }[] = [
  { id: "approve", label: "Mark approved", icon: "check-circle" },
  { id: "review", label: "Move to review", icon: "clock" },
  { id: "assign", label: "Assign to me", icon: "user" },
  { id: "export", label: "Export CSV", icon: "download" },
  { id: "delete", label: "Delete selected", icon: "trash", danger: true },
];

type RowMenu = { id: string; left: number; top: number };

export function RequirementsTable({
  rows,
  filteredCount,
  total,
  page,
  pageSize,
  tab,
  tabCounts,
  search,
  filters,
  selectedIds,
  selectedArtifactName,
  onSearch,
  onTab,
  onFilters,
  onPage,
  onPageSize,
  onToggleRow,
  onTogglePage,
  onBulk,
  onView,
  onEdit,
  onCopy,
  onDelete,
}: {
  rows: Requirement[];
  filteredCount: number;
  total: number;
  page: number;
  pageSize: number;
  tab: RequirementTab;
  tabCounts: Record<RequirementTab, number>;
  search: string;
  filters: RequirementFilters;
  selectedIds: Set<string>;
  selectedArtifactName: string;
  onSearch: (value: string) => void;
  onTab: (tab: RequirementTab) => void;
  onFilters: (filters: RequirementFilters) => void;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
  onToggleRow: (id: string) => void;
  onTogglePage: (checked: boolean) => void;
  onBulk: (action: BulkAction) => void;
  onView: (requirement: Requirement) => void;
  onEdit: (requirement: Requirement) => void;
  onCopy: (requirement: Requirement) => void;
  onDelete: (requirement: Requirement) => void;
}) {
  const [popover, setPopover] = useState<"filter" | "bulk" | null>(null);
  const [menu, setMenu] = useState<RowMenu | null>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const pageIds = rows.map((row) => row.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
  const somePageSelected = pageIds.some((id) => selectedIds.has(id));
  const selectedCount = selectedIds.size;
  const activeFilters = Object.values(filters).filter((value) => value !== "all").length;
  const totalPages = Math.max(1, Math.ceil(filteredCount / pageSize));
  const start = filteredCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, filteredCount);

  function openMenu(
    event: React.MouseEvent<HTMLButtonElement>,
    requirement: Requirement,
  ) {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const width = 184;
    const height = 158;
    const left = Math.min(
      window.innerWidth - width - 8,
      Math.max(8, rect.right - width),
    );
    const top =
      rect.bottom + height + 8 > window.innerHeight
        ? Math.max(8, rect.top - height - 8)
        : rect.bottom + 6;
    setMenu({ id: requirement.id, left, top });
  }

  const menuRequirement = menu
    ? rows.find((row) => row.id === menu.id) ?? null
    : null;

  return (
    <section className="nf-card flex min-w-0 flex-col">
      <div className="flex items-start justify-between gap-3 px-4 pb-2.5 pt-3.5">
        <div className="min-w-0">
          <h2 className="flex items-baseline gap-1.5 text-[14px] font-semibold tracking-[-0.015em] text-ink">
            Requirements
            <span className="text-[12px] font-medium text-subtle tnum">
              ({total})
            </span>
          </h2>
          <p className="mt-0.5 truncate text-[10.5px] text-subtle">
            Extracted from {selectedArtifactName}
          </p>
        </div>
        <Badge tone="warn" className="shrink-0">
          G1 draft
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 pb-2.5">
        <div className="relative min-w-[160px] flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
          />
          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search requirements…"
            aria-label="Search requirements"
            className="h-8 w-full rounded-lg border border-line bg-elevated/60 pl-8 pr-8 text-[11.5px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearch("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-subtle transition-colors hover:bg-overlay hover:text-ink"
            >
              <Icon name="x" className="h-3 w-3" />
            </button>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setPopover(popover === "filter" ? null : "filter")}
            aria-expanded={popover === "filter"}
            aria-haspopup="dialog"
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium transition-colors",
              activeFilters > 0 || popover === "filter"
                ? "border-brand/30 bg-brand-soft text-brand"
                : "border-line bg-elevated/60 text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            <Icon name="filter" className="h-3.5 w-3.5" />
            Filter
            {activeFilters > 0 ? (
              <span className="rounded-full bg-brand px-1 text-[9px] leading-[14px] text-white tnum">
                {activeFilters}
              </span>
            ) : null}
          </button>

          {popover === "filter" ? (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setPopover(null)}
                aria-hidden
              />
              <div
                role="dialog"
                aria-label="Filter requirements"
                className="absolute right-0 top-full z-30 mt-1 w-[min(320px,calc(100vw-2rem))] rounded-xl border border-line-strong bg-overlay p-3 shadow-pop"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[12px] font-medium text-ink">Filter requirements</p>
                  <button
                    type="button"
                    onClick={() =>
                      onFilters({
                        type: "all",
                        priority: "all",
                        status: "all",
                        assignee: "all",
                      })
                    }
                    className="text-[10.5px] font-medium text-brand hover:text-brand-strong"
                  >
                    Clear all
                  </button>
                </div>
                <div className="mt-2.5 space-y-2">
                  <FilterField label="Type">
                    <FilterSelect
                      value={filters.type}
                      onChange={(value) => onFilters({ ...filters, type: value })}
                      options={typeOptions}
                      ariaLabel="Filter by type"
                      className="w-full"
                    />
                  </FilterField>
                  <FilterField label="Priority">
                    <FilterSelect
                      value={filters.priority}
                      onChange={(value) => onFilters({ ...filters, priority: value })}
                      options={priorityOptions}
                      ariaLabel="Filter by priority"
                      className="w-full"
                    />
                  </FilterField>
                  <FilterField label="Status">
                    <FilterSelect
                      value={filters.status}
                      onChange={(value) => onFilters({ ...filters, status: value })}
                      options={statusOptions}
                      ariaLabel="Filter by status"
                      className="w-full"
                    />
                  </FilterField>
                  <FilterField label="Assignee">
                    <FilterSelect
                      value={filters.assignee}
                      onChange={(value) => onFilters({ ...filters, assignee: value })}
                      options={[
                        { value: "all", label: "All assignees" },
                        ...assignees.map((person) => ({
                          value: person.initials,
                          label: `${person.name} (${person.initials})`,
                        })),
                      ]}
                      ariaLabel="Filter by assignee"
                      className="w-full"
                    />
                  </FilterField>
                </div>
                <div className="mt-3 flex justify-end">
                  <Button size="sm" onClick={() => setPopover(null)}>
                    Done
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setPopover(popover === "bulk" ? null : "bulk")}
            aria-expanded={popover === "bulk"}
            aria-haspopup="menu"
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium transition-colors",
              selectedCount > 0
                ? "border-brand/30 bg-brand-soft text-brand"
                : "border-line bg-elevated/60 text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            <Icon name="list-checks" className="h-3.5 w-3.5" />
            Bulk Actions
            {selectedCount > 0 ? (
              <span className="rounded-full bg-brand px-1 text-[9px] leading-[14px] text-white tnum">
                {selectedCount}
              </span>
            ) : null}
            <Icon name="chevron-down" className="h-3 w-3" />
          </button>

          {popover === "bulk" ? (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setPopover(null)}
                aria-hidden
              />
              <div
                role="menu"
                aria-label="Bulk actions"
                className="absolute right-0 top-full z-30 mt-1 w-48 rounded-xl border border-line-strong bg-overlay p-1 shadow-pop"
              >
                <p className="px-2 py-1 text-[9.5px] uppercase tracking-wide text-subtle">
                  {selectedCount === 0
                    ? "Select requirements first"
                    : `${selectedCount} selected`}
                </p>
                {bulkItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={selectedCount === 0}
                    onClick={() => {
                      onBulk(item.id);
                      setPopover(null);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                      item.danger
                        ? "text-danger hover:bg-danger-soft"
                        : "text-muted hover:bg-elevated hover:text-ink",
                    )}
                  >
                    <Icon
                      name={item.icon}
                      className={cn(
                        "h-3.5 w-3.5",
                        item.danger ? "text-danger" : "text-subtle",
                      )}
                    />
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-4 pb-3">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              aria-pressed={active}
              className={cn(
                "inline-flex h-6 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-medium transition-colors",
                active
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-elevated/40 text-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "tnum",
                  active ? "text-white/75" : "text-subtle",
                )}
              >
                ({tabCounts[item.id]})
              </span>
            </button>
          );
        })}
      </div>

      <div className="min-w-0 flex-1 overflow-x-auto border-t border-line">
        <table className="w-full min-w-[560px] table-fixed border-collapse text-left">
          <caption className="sr-only">
            Customer Portal Revamp requirements, page {page} of {totalPages}
          </caption>
          <thead>
            <tr className="border-b border-line bg-elevated/20 text-[10px] font-medium text-subtle">
              <th className="w-7 py-2 pl-3 pr-1">
                <Checkbox
                  checked={allPageSelected}
                  indeterminate={!allPageSelected && somePageSelected}
                  onChange={onTogglePage}
                  label="Select all requirements on this page"
                />
              </th>
              <th className="w-[52px] px-1.5 py-2 font-medium">ID</th>
              <th className="min-w-[160px] px-1.5 py-2 font-medium">Requirement</th>
              <th className="w-[88px] px-1.5 py-2 font-medium">Type</th>
              <th className="w-[58px] px-1.5 py-2 font-medium">Priority</th>
              <th className="w-[86px] px-1.5 py-2 font-medium">Status</th>
              <th className="w-[54px] px-1 py-2 font-medium">Assignee</th>
              <th className="w-8 px-1 py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((requirement) => {
              const selected = selectedIds.has(requirement.id);
              const person = assignees.find(
                (candidate) => candidate.initials === requirement.assignee,
              );

              return (
                <tr
                  key={requirement.id}
                  className={cn(
                    "group transition-colors",
                    selected ? "bg-brand-soft" : "hover:bg-elevated/25",
                  )}
                >
                  <td className="py-2.5 pl-3 pr-1">
                    <Checkbox
                      checked={selected}
                      onChange={() => onToggleRow(requirement.id)}
                      label={`Select ${requirement.id}`}
                    />
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2.5 font-mono text-[10px] text-subtle">
                    {requirement.id}
                  </td>
                  <td className="px-1.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => onView(requirement)}
                      title={requirement.title}
                      className="block max-w-full truncate text-left text-[11px] font-medium text-ink transition-colors hover:text-brand"
                    >
                      {requirement.title}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] text-muted">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          typeDot[requirement.type],
                        )}
                      />
                      {requirement.type}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2.5">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-md border px-1 py-[2px] text-[9.5px] font-medium",
                        priorityClass[requirement.priority],
                      )}
                    >
                      {requirement.priority}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-2.5">
                    <Badge
                      tone={statusTone[requirement.status]}
                      dot
                      className="gap-1 px-1 py-[2px] text-[9px]"
                    >
                      {requirement.status}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-1 py-2.5">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-line bg-elevated text-[8.5px] font-semibold text-muted"
                      title={person?.name ?? requirement.assignee}
                      aria-label={`Assigned to ${person?.name ?? requirement.assignee}`}
                    >
                      {requirement.assignee}
                    </span>
                  </td>
                  <td className="px-1 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={(event) => openMenu(event, requirement)}
                      aria-label={`Actions for ${requirement.id}`}
                      aria-haspopup="menu"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md text-subtle transition-colors hover:bg-overlay hover:text-ink"
                    >
                      <Icon name="ellipsis" className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 border-t border-line px-5 py-12 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-elevated text-subtle">
              <Icon name="search" className="h-4 w-4" />
            </span>
            <p className="text-[12.5px] font-medium text-ink">
              No requirements match those filters
            </p>
            <p className="max-w-[300px] text-[11px] text-muted">
              Try a different search term, category or filter — or extract new
              requirements from a source artifact.
            </p>
            <Button
              size="sm"
              className="mt-1"
              onClick={() => {
                onSearch("");
                onTab("all");
                onFilters({
                  type: "all",
                  priority: "all",
                  status: "all",
                  assignee: "all",
                });
              }}
            >
              Reset filters
            </Button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-b-xl2 border-t border-line px-4 py-2.5">
        <p className="text-[10px] text-subtle">
          Showing <span className="text-muted tnum">{start}–{end}</span> of{" "}
          <span className="text-muted tnum">{filteredCount}</span> requirements
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[9.5px] text-subtle">Rows per page</span>
            <select
              value={pageSize}
              onChange={(event) => onPageSize(Number(event.target.value))}
              aria-label="Rows per page"
              className="h-6 rounded-md border border-line bg-elevated/60 px-1 text-[10px] text-muted outline-none focus:border-brand/60"
            >
              {[6, 12, 24].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          <nav className="flex items-center gap-0.5" aria-label="Requirements pagination">
            {paginationItems(page, totalPages).map((item, index) =>
              item === "ellipsis" ? (
                <span
                  key={`ellipsis-${index}`}
                  className="flex h-6 w-6 items-center justify-center text-[10px] text-subtle"
                  aria-hidden
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPage(item)}
                  aria-label={`Page ${item}`}
                  aria-current={item === page ? "page" : undefined}
                  className={cn(
                    "flex h-6 min-w-[24px] items-center justify-center rounded-md border px-1 text-[10px] font-medium transition-colors tnum",
                    item === page
                      ? "border-brand bg-brand text-white"
                      : "border-transparent text-muted hover:border-line hover:bg-elevated hover:text-ink",
                  )}
                >
                  {item}
                </button>
              ),
            )}
          </nav>
        </div>
      </div>

      {menu && menuRequirement ? (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setMenu(null)}
            aria-hidden
          />
          <div
            role="menu"
            aria-label={`Actions for ${menuRequirement.id}`}
            className="fixed z-50 w-[184px] rounded-lg border border-line-strong bg-overlay p-1 shadow-pop"
            style={{ left: menu.left, top: menu.top }}
          >
            {[
              {
                label: "View details",
                icon: "eye",
                action: () => onView(menuRequirement),
              },
              {
                label: "Edit requirement",
                icon: "edit",
                action: () => onEdit(menuRequirement),
              },
              {
                label: "Copy requirement ID",
                icon: "copy",
                action: () => onCopy(menuRequirement),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.action();
                  setMenu(null);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-muted transition-colors hover:bg-elevated hover:text-ink"
              >
                <Icon name={item.icon} className="h-3.5 w-3.5 text-subtle" />
                {item.label}
              </button>
            ))}
            <div className="my-1 h-px bg-line" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDelete(menuRequirement);
                setMenu(null);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-danger transition-colors hover:bg-danger-soft"
            >
              <Icon name="trash" className="h-3.5 w-3.5" />
              Delete requirement
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[9.5px] font-medium uppercase tracking-[0.08em] text-subtle">
        {label}
      </span>
      {children}
    </label>
  );
}

function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      aria-label={label}
      className="h-3.5 w-3.5 cursor-pointer rounded border-line bg-elevated accent-brand"
    />
  );
}

function paginationItems(
  current: number,
  total: number,
): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, "ellipsis", total];
  }
  if (current >= total - 2) {
    return [1, "ellipsis", total - 2, total - 1, total];
  }
  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
}
