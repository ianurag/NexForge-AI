"use client";

import type {
  AuthErrorCode,
  AuthSession,
  LoginCredentials,
  LoginResult,
  SecuritySettings,
} from "./types";
import { defaultSecuritySettings } from "./types";

/**
 * Authentication service interface.
 *
 * The UI only ever talks to this interface, so replacing the demo adapter with
 * REST, OAuth, OIDC or SAML requires a new implementation — not a redesign.
 */
export type AuthService = {
  readonly kind: "demo" | "backend";
  login(credentials: LoginCredentials): Promise<LoginResult>;
  logout(): Promise<void>;
  session(): Promise<AuthSession | null>;
  renew(): Promise<AuthSession | null>;
  securitySettings(): SecuritySettings;
};

const SECURITY_KEY = "nf-security-settings";

/** Reads admin-managed security settings (non-sensitive only). */
export function readSecuritySettings(): SecuritySettings {
  if (typeof window === "undefined") return defaultSecuritySettings;
  try {
    const raw = window.localStorage.getItem(SECURITY_KEY);
    if (!raw) return defaultSecuritySettings;
    return { ...defaultSecuritySettings, ...(JSON.parse(raw) as Partial<SecuritySettings>) };
  } catch {
    return defaultSecuritySettings;
  }
}

export function writeSecuritySettings(next: SecuritySettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SECURITY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("nf-security-changed"));
  } catch {
    /* storage unavailable */
  }
}

async function readFailure(
  response: Response,
): Promise<{ error: string; code: AuthErrorCode }> {
  try {
    const body = (await response.json()) as { error?: string; code?: AuthErrorCode };
    return {
      error: body.error ?? "Sign-in failed. Please try again.",
      code: body.code ?? "unknown",
    };
  } catch {
    return { error: "Sign-in failed. Please try again.", code: "unknown" };
  }
}

/**
 * Demo adapter: credentials are validated by the signed-cookie route handler.
 * This is a demonstration mechanism, not application security.
 */
const demoAdapter: AuthService = {
  kind: "demo",

  async login(credentials) {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const failure = await readFailure(response);
        return { ok: false, ...failure };
      }

      const session = await this.session();
      if (!session) {
        return {
          ok: false,
          error: "Session could not be established.",
          code: "unknown",
        };
      }
      return { ok: true, session };
    } catch {
      return {
        ok: false,
        error: "Unable to reach the authentication service.",
        code: "network",
      };
    }
  },

  async logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* best effort — the client clears state regardless */
    }
  },

  async session() {
    try {
      const response = await fetch("/api/auth/session", {
        cache: "no-store",
        // 401 is the expected "not signed in" answer; do not spam the console.
        credentials: "same-origin",
      });
      if (response.status === 401) return null;
      if (!response.ok) return null;
      const body = (await response.json()) as { ok: boolean; session: AuthSession };
      return body.ok ? body.session : null;
    } catch {
      return null;
    }
  },

  async renew() {
    try {
      const response = await fetch("/api/auth/renew", { method: "POST" });
      if (!response.ok) return null;
      return this.session();
    } catch {
      return null;
    }
  },

  securitySettings() {
    return readSecuritySettings();
  },
};

export const authService: AuthService = demoAdapter;
