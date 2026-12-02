import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthBackdrop } from "@/components/auth/auth-backdrop";
import { BrandPanel } from "@/components/auth/brand-panel";
import { LoginForm } from "@/components/auth/login-form";
import { ThemeToggle } from "@/components/shell/theme-toggle";

export const metadata: Metadata = {
  title: "Sign in — NexForge AI",
  description:
    "Sign in to the NexForge AI autonomous software factory. Enterprise SSO, Google and password authentication.",
};

export default function LoginPage() {
  return (
    <main className="relative min-h-dvh bg-base">
      <AuthBackdrop />

      <div className="absolute inset-x-0 top-0 z-20 flex justify-end px-5 py-5 sm:px-8">
        <ThemeToggle />
      </div>

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[1320px] flex-col justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-10 xl:gap-16">
          <BrandPanel />

          <div className="flex flex-col items-center">
            <Suspense
              fallback={
                <div className="h-[520px] w-full max-w-[440px] animate-pulse rounded-2xl border border-line bg-elevated/60" />
              }
            >
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}
