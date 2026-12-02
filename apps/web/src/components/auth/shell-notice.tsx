"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ToastViewport, type ToastMessage } from "@/components/workflows/toast";
import { useAuth } from "@/lib/auth/context";

/**
 * One-shot notices shown after navigation: successful sign-in, manual logout
 * and session expiry. Reads the reason from the URL, then strips it so a
 * refresh does not re-announce a stale event.
 */
export function ShellNotice() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("reason");
    if (!reason || !user) return;

    const message =
      reason === "login"
        ? { text: "Signed in", detail: `Welcome back, ${user.fullName}.`, tone: "success" as const }
        : reason === "logout"
          ? { text: "Signed out", detail: "You have been signed out securely.", tone: "success" as const }
          : null;

    if (!message) return;

    setToast({ id: Date.now(), message: message.text, detail: message.detail, tone: message.tone });

    params.delete("reason");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, user]);

  return <ToastViewport toast={toast} onDismiss={() => setToast(null)} />;
}
