"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/lib/auth/context";

/**
 * Session expiry warning shown inside the configured warning window. Offers a
 * secure renewal so an active user is not kicked out mid-task.
 */
export function SessionExpiryBanner() {
  const { expiringSoon, msRemaining, renew, settings } = useAuth();
  const [renewing, setRenewing] = useState(false);

  if (!expiringSoon) return null;

  const seconds = Math.ceil(msRemaining / 1000);
  const minutes = Math.floor(seconds / 60);
  const label =
    minutes > 0 ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;

  async function handleRenew() {
    setRenewing(true);
    await renew();
    setRenewing(false);
  }

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-warn/25 bg-warn-soft px-4 py-2"
    >
      <Icon name="clock" className="h-3.5 w-3.5 shrink-0 text-warn" />
      <p className="min-w-0 flex-1 text-[11.5px] text-muted">
        <span className="font-medium text-ink">Your session expires in {label}.</span>{" "}
        Sign in again to keep working — unsaved changes will be lost.
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={handleRenew}
          disabled={renewing}
          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-warn/35 bg-surface px-2.5 text-[11px] font-medium text-warn transition-colors hover:bg-overlay disabled:pointer-events-none disabled:opacity-60"
        >
          {renewing ? (
            <Icon name="loader" className="h-3 w-3 animate-spin" />
          ) : (
            <Icon name="refresh" className="h-3 w-3" />
          )}
          {renewing ? "Renewing…" : "Stay signed in"}
        </button>
        <a
          href="/logout?reason=expired"
          className="text-[11px] font-medium text-muted underline decoration-line underline-offset-2 transition-colors hover:text-ink"
        >
          Sign out
        </a>
      </div>
      <span className="sr-only">
        Session timeout configured to {settings.sessionTimeoutMinutes} minutes.
      </span>
    </div>
  );
}
