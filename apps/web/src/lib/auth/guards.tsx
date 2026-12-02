"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "./context";

/**
 * Only allow redirects back into this application. Rejects absolute URLs,
 * protocol-relative URLs, auth screens and anything that could become an open
 * redirect.
 */
export function safeRedirectTarget(value: string | null | undefined): string | null {
  if (!value) return null;
  // Must be a single leading slash, not "//" or "/\".
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  if (value.includes("://")) return null;

  const path = value.split("?")[0];

  // Never bounce back to the auth screens.
  if (path === "/login" || path === "/logout") return null;

  // Reject control characters and encoded tricks.
  if (/[\u0000-\u001f\u007f]/.test(value)) return null;
  if (/%2f%2f|%5c/i.test(value)) return null;

  return value;
}

/**
 * Blocks rendering of protected content until the session has been validated.
 * Prevents the flash of authenticated UI on refresh or direct URL access.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (status !== "unauthenticated") return;
    const query = searchParams.toString();
    const requested = query ? `${pathname}?${query}` : pathname;
    const target = safeRedirectTarget(requested);
    router.replace(target ? `/login?next=${encodeURIComponent(target)}` : "/login");
  }, [status, router, pathname, searchParams]);

  if (status !== "authenticated") {
    return (
      <div
        className="flex min-h-[70vh] items-center justify-center"
        role="status"
        aria-live="polite"
        aria-label="Verifying your session"
      >
        <div className="flex flex-col items-center gap-3">
          <span className="relative flex h-10 w-10 items-center justify-center">
            <span className="absolute inset-0 animate-pulse-ring rounded-full" />
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-line-strong border-t-brand" />
          </span>
          <p className="text-[12px] text-subtle">Verifying session…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * Role guard for admin surfaces. Renders an explicit denial rather than a
 * redirect loop, and must be backed by server-side authorisation.
 */
export function RequireRole({
  roles,
  children,
}: {
  roles: string[];
  children: React.ReactNode;
}) {
  const { user, status } = useAuth();

  if (status === "loading") return null;

  if (!user || !roles.includes(user.roleId)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="nf-card w-full max-w-[420px] p-6 text-center">
          <p className="text-[15px] font-semibold text-ink">Access denied</p>
          <p className="mt-1 text-[12px] leading-relaxed text-muted">
            Your role ({user?.role ?? "unknown"}) does not have permission to view this
            area. Contact a platform administrator if you need access.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
