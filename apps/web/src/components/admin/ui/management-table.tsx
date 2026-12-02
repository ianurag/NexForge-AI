"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/workflows/dialog";
import { AdminEmpty } from "./admin-ui";

export type Column<T> = {
  key: string;
  label: string;
  /** Pixel width hint; keeps numeric columns stable. */
  width?: string;
  align?: "left" | "right";
  render: (row: T) => React.ReactNode;
  /** Value used for sorting; omit to disable sorting on the column. */
  sortValue?: (row: T) => string | number;
  /** Value used for filtering; omit to exclude from global search. */
  searchValue?: (row: T) => string;
  hideBelow?: "sm" | "md" | "lg" | "xl";
};

export type RowAction<T> = {
  label: string;
  icon?: string;
  onClick: (row: T) => void;
  danger?: boolean;
  hidden?: (row: T) => boolean;
};

type FilterOption = { value: string; label: string };

export function ManagementTable<T extends { id: string }>({
  rows,
  columns,
  actions,
  searchPlaceholder = "Search…",
  filters = [],
  filterValue,
  onFilterChange,
  pageSize = 8,
  emptyTitle = "Nothing here yet",
  emptyDetail,
  onRowClick,
  toolbarExtra,
  initialSort,
}: {
  rows: T[];
  columns: Column<T>[];
  actions?: RowAction<T>[];
  searchPlaceholder?: string;
  filters?: { value: string; options: FilterOption[]; onChange: (value: string) => void; ariaLabel: string }[];
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  pageSize?: number;
  emptyTitle?: string;
  emptyDetail?: string;
  onRowClick?: (row: T) => void;
  toolbarExtra?: React.ReactNode;
  initialSort?: { key: string; direction: "asc" | "desc" };
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: string; direction: "asc" | "desc" }>(
    initialSort ?? { key: columns[0]?.key ?? "", direction: "asc" },
  );
  const [page, setPage] = useState(1);
  const [menu, setMenu] = useState<{
    row: T;
    left: number;
    top: number;
  } | null>(null);

  useEffect(() => {
    setPage(1);
  }, [query, filterValue]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((column) => {
        if (!column.searchValue) return false;
        return column.searchValue(row).toLowerCase().includes(q);
      }),
    );
  }, [rows, columns, query]);

  const sorted = useMemo(() => {
    const column = columns.find((item) => item.key === sort.key);
    if (!column?.sortValue) return filtered;
    const sortedRows = [...filtered].sort((a, b) => {
      const av = column.sortValue!(a);
      const bv = column.sortValue!(b);
      if (typeof av === "number" && typeof bv === "number") return av - bv;
      return String(av).localeCompare(String(bv));
    });
    return sort.direction === "desc" ? sortedRows.reverse() : sortedRows;
  }, [filtered, columns, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const paged = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);
  const start = sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, sorted.length);

  const visibleColumns = columns;

  function openMenuRow(row: T) {
    const target = document.querySelector<HTMLElement>(`[data-row="${row.id}"]`);
    if (!target) return;
    openMenuFromRect(target.getBoundingClientRect(), row);
  }

  function openMenuAt(event: React.MouseEvent<HTMLButtonElement>, row: T) {
    event.stopPropagation();
    openMenuFromRect(event.currentTarget.getBoundingClientRect(), row);
  }

  function openMenuFromRect(rect: DOMRect, row: T) {
    const width = 208;
    const height = 44 * (actions?.length ?? 1) + 16;
    const left = Math.min(window.innerWidth - width - 8, Math.max(8, rect.right - width));
    const top =
      rect.bottom + height + 8 > window.innerHeight
        ? Math.max(8, rect.top - height - 8)
        : rect.bottom + 6;
    setMenu({ row, left, top });
  }

  function openMenu(event: React.MouseEvent<HTMLButtonElement>, row: T) {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const width = 208;
    const height = 44 * (actions?.length ?? 1) + 16;
    const left = Math.min(window.innerWidth - width - 8, Math.max(8, rect.right - width));
    const top =
      rect.bottom + height + 8 > window.innerHeight
        ? Math.max(8, rect.top - height - 8)
        : rect.bottom + 6;
    setMenu({ row, left, top });
  }

  const hideClass = (hide?: Column<T>["hideBelow"]) =>
    hide === "sm"
      ? "hidden sm:table-cell"
      : hide === "md"
        ? "hidden md:table-cell"
        : hide === "lg"
          ? "hidden lg:table-cell"
          : hide === "xl"
            ? "hidden xl:table-cell"
            : "";

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2 px-3 pb-2.5 pt-3">
        <div className="relative min-w-[170px] flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-8 w-full rounded-lg border border-line bg-elevated/60 pl-8 pr-7 text-[11.5px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-brand/60"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-subtle hover:bg-overlay hover:text-ink"
            >
              <Icon name="x" className="h-3 w-3" />
            </button>
          ) : null}
        </div>

        {filters.map((filter) => (
          <select
            key={filter.ariaLabel}
            value={
              onFilterChange && filters.length === 1 && filterValue !== undefined
                ? filterValue
                : undefined
            }
            defaultValue={
              onFilterChange && filters.length === 1 ? undefined : filter.options[0]?.value
            }
            onChange={(event) => filter.onChange(event.target.value)}
            aria-label={filter.ariaLabel}
            className="h-8 rounded-lg border border-line bg-elevated/60 px-2 text-[11px] text-muted outline-none focus:border-brand/60"
          >
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}

        {toolbarExtra}
      </div>

      {sorted.length === 0 ? (
        <AdminEmpty
          title={emptyTitle}
          detail={emptyDetail ?? "Adjust the filters or search for another term."}
        />
      ) : (
        <>
          {/* Small screens: stacked rows so nothing is clipped off-screen. */}
          <ul className="divide-y divide-line border-t border-line md:hidden">
            {paged.map((row) => {
              const [primary, ...rest] = visibleColumns;
              const meta = rest
                .filter((column) => column.hideBelow !== "md" && column.hideBelow !== "lg")
                .slice(0, 3);
              return (
                <li key={`m-${row.id}`}>
                  <button
                    type="button"
                    onClick={() => (onRowClick ? onRowClick(row) : openMenuRow(row))}
                    className="flex w-full items-start gap-2 px-3 py-2.5 text-left transition-colors hover:bg-elevated/25"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block min-w-0 text-[10.5px]">{primary?.render(row)}</span>
                      {meta.length ? (
                        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                          {meta.map((column) => (
                            <span
                              key={column.key}
                              className="inline-flex max-w-full items-center gap-1 text-[9px] text-subtle"
                            >
                              <span className="uppercase tracking-wide opacity-70">
                                {column.label}
                              </span>
                              <span className="truncate text-muted">{column.render(row)}</span>
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </span>
                    {actions?.length ? (
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label={`Actions for ${row.id}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          openMenuAt(event as unknown as React.MouseEvent<HTMLButtonElement>, row);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            const rect = event.currentTarget.getBoundingClientRect();
                            openMenuFromRect(rect, row);
                          }
                        }}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-subtle"
                      >
                        <Icon name="ellipsis" className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="hidden w-full max-w-full overflow-x-auto border-t border-line md:block">
            <table className="w-full min-w-[620px] table-fixed border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-elevated/20 text-[9.5px] font-medium text-subtle">
                  {visibleColumns.map((column) => {
                    const active = sort.key === column.key;
                    return (
                      <th
                        key={column.key}
                        className={cn(
                          "py-1.5 pl-3 pr-1.5 font-medium",
                          column.align === "right" && "text-right",
                          hideClass(column.hideBelow),
                        )}
                        style={{ width: column.width }}
                      >
                        {column.sortValue ? (
                          <button
                            type="button"
                            onClick={() =>
                              setSort((current) =>
                                current.key === column.key
                                  ? {
                                      key: column.key,
                                      direction:
                                        current.direction === "asc" ? "desc" : "asc",
                                    }
                                  : { key: column.key, direction: "asc" },
                              )
                            }
                            className={cn(
                              "inline-flex items-center gap-1 transition-colors hover:text-ink",
                              active && "text-ink",
                              column.align === "right" && "flex-row-reverse",
                            )}
                          >
                            {column.label}
                            <Icon
                              name={
                                active && sort.direction === "desc"
                                  ? "chevron-down"
                                  : "chevron-right"
                              }
                              className={cn(
                                "h-2.5 w-2.5",
                                !active && "opacity-0",
                              )}
                            />
                          </button>
                        ) : (
                          column.label
                        )}
                      </th>
                    );
                  })}
                  {actions?.length ? (
                    <th className="w-8 py-1.5 pl-1 pr-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {paged.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onRowClick?.(row)}
                    className={cn(
                      "transition-colors hover:bg-elevated/25",
                      onRowClick && "cursor-pointer",
                    )}
                  >
                    {visibleColumns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          "truncate py-2 pl-3 pr-1.5 text-[10.5px] text-muted",
                          column.align === "right" && "text-right",
                          hideClass(column.hideBelow),
                        )}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                    {actions?.length ? (
                      <td className="py-2 pl-1 pr-3 text-right">
                        <button
                          type="button"
                          onClick={(event) => openMenu(event, row)}
                          aria-label={`Actions for ${row.id}`}
                          aria-haspopup="menu"
                          className="inline-flex h-6 w-6 items-center justify-center rounded text-subtle transition-colors hover:bg-overlay hover:text-ink"
                        >
                          <Icon name="ellipsis" className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2">
            <p className="text-[9.5px] text-subtle">
              Showing <span className="text-muted tnum">{start}–{end}</span> of{" "}
              <span className="text-muted tnum">{sorted.length}</span>
            </p>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={safePage === 1}
                aria-label="Previous page"
                className="flex h-6 w-6 items-center justify-center rounded-md text-subtle transition-colors hover:bg-elevated hover:text-ink disabled:pointer-events-none disabled:opacity-40"
              >
                <Icon name="chevron-right" className="h-3 w-3 rotate-180" />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1)
                .filter(
                  (item) =>
                    pageCount <= 6 ||
                    item === 1 ||
                    item === pageCount ||
                    Math.abs(item - safePage) <= 1,
                )
                .map((item, index, list) => (
                  <span key={item} className="flex items-center">
                    {index > 0 && item - list[index - 1] > 1 ? (
                      <span className="px-0.5 text-[9px] text-subtle">…</span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setPage(item)}
                      aria-label={`Page ${item}`}
                      aria-current={item === safePage ? "page" : undefined}
                      className={cn(
                        "flex h-6 min-w-[22px] items-center justify-center rounded-md px-1 text-[9.5px] tnum transition-colors",
                        item === safePage
                          ? "bg-brand text-white"
                          : "text-muted hover:bg-elevated hover:text-ink",
                      )}
                    >
                      {item}
                    </button>
                  </span>
                ))}
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                disabled={safePage === pageCount}
                aria-label="Next page"
                className="flex h-6 w-6 items-center justify-center rounded-md text-subtle transition-colors hover:bg-elevated hover:text-ink disabled:pointer-events-none disabled:opacity-40"
              >
                <Icon name="chevron-right" className="h-3 w-3" />
              </button>
            </div>
          </div>
        </>
      )}

      {menu ? (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setMenu(null)}
            aria-hidden
          />
          <div
            role="menu"
            aria-label="Row actions"
            className="fixed z-50 w-52 rounded-lg border border-line-strong bg-overlay p-1 shadow-pop"
            style={{ left: menu.left, top: menu.top }}
          >
            {actions
              ?.filter((action) => !action.hidden?.(menu.row))
              .map((action) => (
                <button
                  key={action.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    action.onClick(menu.row);
                    setMenu(null);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11px] transition-colors",
                    action.danger
                      ? "text-danger hover:bg-danger-soft"
                      : "text-muted hover:bg-elevated hover:text-ink",
                  )}
                >
                  {action.icon ? (
                    <Icon
                      name={action.icon}
                      className={cn(
                        "h-3.5 w-3.5",
                        action.danger ? "text-danger" : "text-subtle",
                      )}
                    />
                  ) : null}
                  {action.label}
                </button>
              ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Drawer form shell                                                   */
/* ------------------------------------------------------------------ */

export type FormErrors = Record<string, string>;

export function ConfigDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 560,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!open) {
      setDirty(false);
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={() => (dirty ? undefined : onClose())}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 flex h-full w-full flex-col border-l border-line-strong bg-overlay shadow-pop"
        style={{ maxWidth: width }}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-[11px] leading-snug text-muted">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-subtle transition-colors hover:bg-elevated hover:text-ink"
          >
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto px-4 py-3.5"
          onChange={() => setDirty(true)}
        >
          {children}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5">
          <p className="truncate text-[9.5px] text-subtle">
            {dirty ? "Unsaved changes" : "No changes yet"}
          </p>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={onClose}>
              Cancel
            </Button>
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}

export function unsavedGuard(open: () => void) {
  return open;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  detail,
  confirmLabel = "Confirm",
  danger,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  detail: string;
  confirmLabel?: string;
  danger?: boolean;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      width={440}
      footer={
        <>
          <Button size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            size="md"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-[11.5px] leading-relaxed text-muted">{detail}</p>
    </Dialog>
  );
}
