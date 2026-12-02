"use client";

import { useEffect, useRef, useState } from "react";
import {
  ToastViewport,
  type ToastMessage,
  type ToastTone,
} from "@/components/workflows/toast";
import { useAdminConfig } from "./config/store";

/**
 * Surfaces every audited admin mutation as a toast. Because all writes funnel
 * through the config store's `audit`, this gives consistent feedback without
 * each tab needing its own notification plumbing.
 */
export function AdminToaster() {
  const { config, hydrated } = useAdminConfig();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const lastSeen = useRef<string | null>(null);
  const counter = useRef(0);

  useEffect(() => {
    const latest = config.audit[0];
    if (!latest) return;
    if (!hydrated) {
      lastSeen.current = latest.id;
      return;
    }
    if (lastSeen.current === null) {
      lastSeen.current = latest.id;
      return;
    }
    if (latest.id === lastSeen.current) return;
    lastSeen.current = latest.id;

    counter.current += 1;
    const tone: ToastTone =
      latest.result === "denied" || latest.result === "error" ? "danger" : "success";
    setToast({
      id: counter.current,
      message: latest.action,
      detail: [latest.resourceId, latest.updated].filter(Boolean).join(" · "),
      tone,
    });
  }, [config.audit, hydrated]);

  return <ToastViewport toast={toast} onDismiss={() => setToast(null)} />;
}
