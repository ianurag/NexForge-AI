"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { primaryNav, secondaryNav, type NavItem } from "./nav";
import { useConfiguredNav } from "./use-configured-nav";

function NavRow({
  item,
  active,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
}) {
  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] font-medium transition-colors duration-150",
        active
          ? "bg-brand-soft text-ink"
          : "text-muted hover:bg-elevated hover:text-ink",
        collapsed && "justify-center px-0",
      )}
    >
      {active ? (
        <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-brand" />
      ) : null}
      <Icon
        name={item.icon}
        className={cn(
          "h-[16px] w-[16px] shrink-0 transition-colors",
          active ? "text-brand" : "text-subtle group-hover:text-muted",
        )}
      />
      {!collapsed ? (
        <>
          <span className="truncate">{item.label}</span>
          {item.badge ? (
            <span className="ml-auto rounded-full bg-warn-soft px-1.5 py-0.5 text-[10px] font-semibold leading-none text-warn">
              {item.badge}
            </span>
          ) : null}
        </>
      ) : item.badge ? (
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-warn" />
      ) : null}
    </Link>
  );
}

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const configured = useConfiguredNav();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]);

  /**
   * Navigation is configuration-driven: the Admin module owns the registry of
   * modules (order, visibility, maintenance). If no configuration has been
   * written yet, the static nav is used so the shell always renders.
   *
   * There is intentionally no standalone "Settings" entry: it resolved to the
   * same destination as Admin, so platform settings live inside Admin's
   * Platform Settings tab. The filter below also strips it from older
   * persisted configurations that still contain the retired module.
   */
  const workspace: NavItem[] = configured
    ? configured
        .filter(
          (module) =>
            module.enabled &&
            (module.route.split("?")[0] !== "/admin" || module.route === "/admin"),
        )
        .map((module) => ({
          href: module.route,
          label: module.maintenance ? `${module.label} (maintenance)` : module.label,
          icon: module.icon,
          description: module.id,
        }))
    : [...primaryNav, ...secondaryNav];

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-line bg-surface/60 backdrop-blur-sm transition-[width] duration-200 ease-out lg:flex",
        collapsed ? "w-[68px]" : "w-[236px]",
      )}
    >
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3" aria-label="Primary">
        {!collapsed ? (
          <p className="px-2 pb-1.5 pt-1 text-2xs font-semibold uppercase tracking-[0.14em] text-subtle/80">
            Workspace
          </p>
        ) : null}
        {workspace.map((item) => (
          <NavRow
            key={item.href}
            item={item}
            active={isActive(item.href)}
            collapsed={collapsed}
          />
        ))}
      </nav>

      <div className="border-t border-line p-2.5">
        {!collapsed ? (
          <div className="mb-2 rounded-lg border border-line bg-elevated/60 p-2.5">
            <div className="flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
              </span>
              <span className="text-[11.5px] font-medium text-ink">All systems operational</span>
            </div>
            <p className="mt-1 pl-3.5 text-[11px] text-subtle">
              Control plane · v0.1.0
            </p>
          </div>
        ) : null}
        <button
          onClick={onToggle}
          className={cn(
            "nf-icon-btn w-full",
            collapsed && "mx-auto",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Icon name={collapsed ? "panel-open" : "panel-close"} className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
