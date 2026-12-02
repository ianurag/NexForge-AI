"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Sidebar } from "./sidebar";
import { TopBar, Logo } from "./topbar";
import { CommandPalette } from "./command-palette";
import { ModuleGuard } from "./module-guard";
import { SessionExpiryBanner } from "@/components/auth/session-expiry-banner";
import { ShellNotice } from "@/components/auth/shell-notice";
import { useUnauthorizedHandler } from "@/lib/auth/use-unauthorized";
import { useAuth } from "@/lib/auth/context";
import { allNav } from "./nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pathname = usePathname();
  const { expire } = useAuth();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useUnauthorizedHandler(() => {
    void expire().finally(() => {
      window.location.assign("/logout?reason=expired");
    });
  });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isPalette = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      if (isPalette) {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setPaletteOpen(false);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-base">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-[13px] focus:text-white"
      >
        Skip to content
      </a>

      <TopBar
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenMobile={() => setMobileOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

        <main id="main" className="relative min-w-0 flex-1 overflow-y-auto">
          <SessionExpiryBanner />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
            style={{ background: "var(--nf-glow)" }}
          />
          <div className="relative mx-auto w-full max-w-[1580px] px-4 pb-10 pt-5 sm:px-6 lg:px-7">
            <ModuleGuard>{children}</ModuleGuard>
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ShellNotice />

      {/* Mobile navigation drawer */}
      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className={cn(
            "absolute inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-200",
            mobileOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 flex w-[264px] flex-col border-r border-line bg-surface transition-transform duration-250 ease-out",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-14 items-center justify-between border-b border-line px-4">
            <Logo />
            <button
              onClick={() => setMobileOpen(false)}
              className="nf-icon-btn"
              aria-label="Close navigation"
            >
              <Icon name="x" className="h-4 w-4" />
            </button>
          </div>
          <nav className="flex-1 space-y-0.5 overflow-y-auto p-2.5" aria-label="Mobile">
            {allNav.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium",
                    active ? "bg-brand-soft text-ink" : "text-muted hover:bg-elevated",
                  )}
                >
                  <Icon
                    name={item.icon}
                    className={cn("h-4 w-4", active ? "text-brand" : "text-subtle")}
                  />
                  {item.label}
                  {item.badge ? (
                    <span className="ml-auto rounded-full bg-warn-soft px-1.5 py-0.5 text-[10px] font-semibold text-warn">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
