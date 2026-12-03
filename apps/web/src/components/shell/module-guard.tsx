"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { useConfiguredNav } from "./use-configured-nav";

/**
 * Route guard for configuration-disabled modules.
 *
 * The Admin module can disable a module in Navigation & Modules. This guard
 * blocks direct URL access to a disabled route and explains why. It reads the
 * same central configuration the sidebar uses, so the two can never disagree.
 *
 * A production deployment must also enforce this server-side; this is the
 * client half of the contract.
 */
export function ModuleGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const configured = useConfiguredNav();

  if (!configured) return <>{children}</>;

  const match = configured.find((module) => {
    const route = module.route.split("?")[0];
    if (route === "/dashboard") return pathname === "/dashboard";
    return pathname === route || pathname.startsWith(`${route}/`);
  });

  // Not a governed module (project workspaces, detail pages, auth) — allow.
  if (!match) return <>{children}</>;

  if (!match.enabled || match.maintenance) {
    const isMaintenance = match.maintenance;
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="nf-card w-full max-w-[460px] p-6 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-warn/30 bg-warn-soft text-warn">
            <Icon name={isMaintenance ? "wrench" : "lock"} className="h-5 w-5" />
          </span>
          <h1 className="mt-3 text-[17px] font-semibold tracking-[-0.02em] text-ink">
            {match.label} is {isMaintenance ? "in maintenance" : "not available"}
          </h1>
          <p className="mx-auto mt-1.5 max-w-[340px] text-[12px] leading-relaxed text-muted">
            {isMaintenance
              ? "An administrator has placed this module in maintenance mode. Read-only surfaces will return shortly."
              : "An administrator has disabled this module for the organisation. Contact your platform administrator if you need access."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-[12px] font-medium text-white transition-colors hover:bg-brand-strong"
            >
              Go to dashboard
            </Link>
            <Link
              href="/admin?tab=settings"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-elevated px-3 text-[12px] font-medium text-ink transition-colors hover:bg-overlay"
            >
              <Icon name="settings" className="h-3.5 w-3.5" />
              Navigation settings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
