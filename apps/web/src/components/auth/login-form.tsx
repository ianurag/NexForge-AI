"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/lib/auth/context";
import { safeRedirectTarget } from "@/lib/auth/guards";
import { demoAccount } from "@/lib/auth/types";
import { AuthLogo } from "./brand-panel";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.29a12 12 0 0 0 0 10.74l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

const fieldClasses =
  "h-11 w-full rounded-lg border border-line bg-elevated/50 pl-9 pr-3 text-[13px] text-ink outline-none transition-colors placeholder:text-subtle hover:border-line-strong focus:border-brand/60 focus:bg-elevated";

const providerClasses =
  "flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-line bg-elevated/30 text-[13px] font-medium text-ink transition-colors hover:border-line-strong hover:bg-elevated disabled:pointer-events-none disabled:opacity-60";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, status, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<"password" | "sso" | "google" | null>(null);

  const nextParam = params.get("next");
  const target = safeRedirectTarget(nextParam) ?? "/dashboard";
  const reason = params.get("reason");
  const demoRequested = params.get("demo") === "1";

  useEffect(() => {
    if (reason === "expired") {
      setNotice("Your session has expired. Please sign in again.");
    } else if (reason === "logout") {
      setNotice("You have been signed out.");
    }
  }, [reason]);

  /**
   * The marketing site's "Try Demo" button links here with `?demo=1`, which
   * pre-fills the demo credentials so the visitor can sign in with one click.
   * Nothing is submitted automatically — the form still requires an action.
   */
  useEffect(() => {
    if (!demoRequested) return;
    setEmail(demoAccount.email);
    setPassword(demoAccount.password);
    setNotice("Demo credentials filled in — select Sign In to continue.");
  }, [demoRequested]);

  /* Authenticated users never see the login screen. */
  useEffect(() => {
    if (status === "authenticated" && user) {
      router.replace(target);
    }
  }, [status, user, router, target]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter your email to continue.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      setError("That email address doesn’t look right.");
      return;
    }
    if (!password) {
      setError("Enter your password to continue.");
      return;
    }

    setPending("password");
    const result = await login({ email: trimmed, password, remember });
    setPending(null);

    if (result.ok) {
      router.replace(target);
    } else {
      setError(result.error);
    }
  }

  async function handleProvider() {
    setError("SSO and Google sign-in are not configured for this demo environment. Use the demo credentials below.");
  }

  const busy = pending !== null;

  return (
    <div className="relative w-full max-w-[440px]">
      <div className="relative overflow-hidden rounded-2xl border border-line-strong/80 bg-elevated/90 p-6 shadow-pop backdrop-blur-xl sm:p-7">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-brand/70 to-transparent"
        />

        <div className="flex flex-col items-center">
          <AuthLogo glyphId="nf-logo-card" />
          <p className="mt-3 text-[13px] text-muted">Sign in to your enterprise workspace</p>
        </div>

        {notice ? (
          <p
            role="status"
            className="mt-4 flex items-start gap-1.5 rounded-lg border border-warn/25 bg-warn-soft px-2.5 py-2 text-[11.5px] leading-snug text-warn"
          >
            <Icon name="clock" className="mt-[1px] h-3.5 w-3.5 shrink-0" />
            {notice}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
          <div>
            <label htmlFor="email" className="nf-label">
              Work Email
            </label>
            <div className="relative mt-1.5">
              <Icon
                name="mail"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
              />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                placeholder="Enter your work email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(error)}
                required
                className={fieldClasses}
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="nf-label">
              Password
            </label>
            <div className="relative mt-1.5">
              <Icon
                name="lock"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
              />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(error)}
                required
                className={cn(fieldClasses, "pr-11")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-subtle transition-colors hover:bg-overlay hover:text-ink"
              >
                <Icon name={showPassword ? "eye-off" : "eye"} className="h-4 w-4" />
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="flex items-start gap-1.5 rounded-lg border border-danger/25 bg-danger-soft px-2.5 py-2 text-[11.5px] leading-snug text-danger"
            >
              <Icon name="alert-triangle" className="mt-[1px] h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-between pt-0.5">
            <label className="flex cursor-pointer select-none items-center gap-2 text-[12px] text-muted">
              <span className="relative flex h-[15px] w-[15px] items-center justify-center">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="peer h-[15px] w-[15px] cursor-pointer appearance-none rounded-[4px] border border-line-strong bg-elevated/60 transition-colors checked:border-brand checked:bg-brand"
                />
                <svg
                  viewBox="0 0 12 12"
                  className="pointer-events-none absolute h-2.5 w-2.5 text-white opacity-0 peer-checked:opacity-100"
                  aria-hidden
                >
                  <path
                    d="M2.5 6.2l2.3 2.3 4.7-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              Remember me
            </label>

            <button
              type="button"
              className="text-[12px] font-medium text-brand transition-colors hover:text-brand-strong"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={busy || status === "loading"}
            className="relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-[#2f6bff] to-[#1b4ddb] text-[13.5px] font-semibold text-white shadow-[0_12px_30px_-14px_rgba(61,123,255,0.95)] transition-all hover:brightness-110 disabled:pointer-events-none disabled:opacity-70"
          >
            {pending === "password" ? (
              <>
                <Icon name="loader" className="h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-[11px] text-subtle">or</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleProvider}
            disabled={busy}
            className={providerClasses}
          >
            <Icon name="shield-check" className="h-4 w-4 text-brand" />
            Sign in with SSO
          </button>

          <button
            type="button"
            onClick={handleProvider}
            disabled={busy}
            className={providerClasses}
          >
            <GoogleMark />
            Sign in with Google
          </button>
        </div>

        <div className="mt-5 rounded-lg border border-line bg-elevated/40 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-subtle">
            <Icon name="sparkles" className="h-3 w-3 text-brand" />
            Demo environment
          </p>
          <p className="mt-1 font-mono text-[10.5px] leading-relaxed text-muted">
            admin@admin.com
            <span className="px-1.5 text-subtle">/</span>
            admin
          </p>
          <p className="mt-1 text-[9.5px] leading-relaxed text-subtle">
            Demonstration credentials only. Replace the demo adapter with your identity
            provider before any production use.
          </p>
        </div>

        <p className="mt-5 text-center text-[12px] text-muted">
          <Link href="/projects/new" className="font-medium text-brand hover:text-brand-strong">
            Request access
          </Link>
          <span className="px-1.5 text-subtle">or</span>
          <Link href="/reports" className="font-medium text-brand hover:text-brand-strong">
            Talk to sales
          </Link>
        </p>

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-4 text-center">
          <Icon name="shield" className="h-4 w-4 shrink-0 text-subtle" />
          <div className="text-left">
            <p className="text-[11px] font-medium text-muted">Secure enterprise access</p>
            <p className="text-[10px] text-subtle">SSO · Encrypted · Enterprise-grade</p>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-[10.5px] text-subtle">
        By continuing you agree to the{" "}
        <span className="text-muted underline decoration-line underline-offset-2">Terms</span> and{" "}
        <span className="text-muted underline decoration-line underline-offset-2">Privacy Policy</span>.
      </p>
    </div>
  );
}
