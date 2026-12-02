import { Suspense } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { RequireAuth } from "@/lib/auth/guards";

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-base">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-line-strong border-t-brand" />
        </div>
      }
    >
      <RequireAuth>
        <AppShell>{children}</AppShell>
      </RequireAuth>
    </Suspense>
  );
}
