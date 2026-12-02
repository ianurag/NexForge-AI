"use client";

import { useId } from "react";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "@/components/auth/user-menu";

export function Logo({ compact = false }: { compact?: boolean }) {
  const gradientId = `nf-logo-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div className="flex items-center gap-2.5">
      <span className="relative flex h-8 w-8 items-center justify-center rounded-[9px] border border-brand/25 bg-brand-soft">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6BA0FF" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          <path
            d="M5 19V5h3.2l7.6 9.4V5H19v14h-3.2L8.2 9.6V19H5Z"
            fill={`url(#${gradientId})`}
          />
        </svg>
      </span>
      {!compact ? (
        <span className="flex items-baseline gap-1.5">
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            NexForge
          </span>
          <span className="text-[15px] font-medium tracking-[-0.02em] text-brand">AI</span>
        </span>
      ) : null}
    </div>
  );
}

export function TopBar({
  onOpenPalette,
  onOpenMobile,
}: {
  onOpenPalette: () => void;
  onOpenMobile: () => void;
}) {
  return (
    <header className="z-30 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface/70 px-3 backdrop-blur-md">
      <button
        onClick={onOpenMobile}
        className="nf-icon-btn lg:hidden"
        aria-label="Open navigation"
      >
        <Icon name="menu" className="h-4 w-4" />
      </button>

      <div className="lg:hidden">
        <Logo compact />
      </div>

      <div className="hidden w-[212px] shrink-0 items-center pl-1 lg:flex">
        <Logo />
      </div>

      <button
        onClick={onOpenPalette}
        className="group flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-elevated/70 px-2.5 text-left transition-colors hover:border-line-strong hover:bg-elevated sm:max-w-[440px]"
        aria-label="Open command palette"
      >
        <Icon name="search" className="h-[15px] w-[15px] shrink-0 text-subtle" />
        <span className="truncate text-[12.5px] text-subtle">
          Search projects, workflows, agents, builds…
        </span>
        <kbd className="ml-auto hidden shrink-0 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-subtle sm:block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        <button className="hidden items-center gap-1.5 rounded-lg border border-line bg-elevated/60 px-2.5 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-line-strong md:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Production
          <Icon name="chevron-down" className="h-3 w-3 text-subtle" />
        </button>

        <button className="hidden items-center gap-1.5 rounded-lg border border-line bg-elevated/60 px-2.5 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-line-strong xl:flex">
          <Icon name="folder" className="h-3.5 w-3.5 text-subtle" />
          Customer Portal Revamp
          <Icon name="chevron-down" className="h-3 w-3 text-subtle" />
        </button>

        <div className="mx-1 hidden h-5 w-px bg-line md:block" />

        <ThemeToggle />

        <button className="nf-icon-btn relative" aria-label="Notifications">
          <Icon name="bell" className="h-[15px] w-[15px]" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-danger ring-2 ring-surface" />
        </button>

        <button className="nf-icon-btn hidden sm:inline-flex" aria-label="Help">
          <Icon name="help" className="h-[15px] w-[15px]" />
        </button>

        <UserMenu />
      </div>
    </header>
  );
}
