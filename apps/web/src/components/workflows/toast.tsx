"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export type ToastTone = "success" | "info" | "danger";

export type ToastMessage = {
  id: number;
  message: string;
  detail?: string;
  tone: ToastTone;
};

const toneMeta: Record<
  ToastTone,
  { icon: string; className: string; label: string }
> = {
  success: {
    icon: "check-circle",
    className: "border-success/30 bg-success-soft text-success",
    label: "Success",
  },
  info: {
    icon: "info",
    className: "border-brand/30 bg-brand-soft text-brand",
    label: "Notice",
  },
  danger: {
    icon: "alert-triangle",
    className: "border-danger/30 bg-danger-soft text-danger",
    label: "Error",
  },
};

export function ToastViewport({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;
  const meta = toneMeta[toast.tone];

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[min(360px,calc(100vw-2rem))] justify-end"
    >
      <div className="pointer-events-auto flex w-full items-start gap-2.5 rounded-xl border border-line-strong bg-overlay p-3 shadow-pop">
        <span
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
            meta.className,
          )}
        >
          <Icon name={meta.icon} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-medium text-ink">{toast.message}</p>
          {toast.detail ? (
            <p className="mt-0.5 text-[11px] leading-snug text-muted">{toast.detail}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-subtle transition-colors hover:bg-elevated hover:text-ink"
        >
          <Icon name="x" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
