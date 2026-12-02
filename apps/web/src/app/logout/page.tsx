"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/lib/auth/context";

/**
 * /logout
 *
 * Completes session cleanup on the client (state + caches), then redirects to
 * /login with an explanatory notice. Rendered outside the shell so no
 * authenticated chrome flashes during cleanup.
 */
export default function LogoutPage() {
  const router = useRouter();
  const { logout, status } = useAuth();
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await logout("manual");
      if (cancelled) return;
      setDone(true);
      router.replace("/login?reason=logout");
    })();
    return () => {
      cancelled = true;
    };
  }, [logout, router]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-base px-5">
      <div className="nf-card w-full max-w-[380px] p-6 text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-brand/25 bg-brand-soft text-brand">
          <Icon
            name={done ? "check" : "logout"}
            className={done ? "h-5 w-5" : "h-5 w-5"}
          />
        </span>
        <h1 className="mt-3 text-[16px] font-semibold tracking-[-0.02em] text-ink">
          {done ? "Signed out" : "Signing you out…"}
        </h1>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">
          {status === "loading"
            ? "Clearing your session."
            : "Your session has been cleared. Redirecting to sign in."}
        </p>
        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-elevated">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
        </div>
      </div>
    </main>
  );
}
