/**
 * Authentication contracts.
 *
 * These types are shared by the server session route handlers, the client
 * auth provider and every consumer (header, guards, admin settings). A real
 * backend adapter must return exactly this shape, so swapping the demo
 * adapter for OIDC/SSO requires no UI changes.
 */

export type AuthMethod = "password" | "sso" | "google" | "saml";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  roleId: string;
  department: string;
  initials: string;
  avatarUrl: string;
  accountStatus: "active" | "suspended";
  mfaEnabled: boolean;
  lastLogin: string;
};

export type AuthSession = {
  user: AuthUser;
  /** ISO timestamp when the session stops being valid. */
  expiresAt: string;
  /** ISO timestamp when the inactivity warning should appear. */
  warnAt: string;
  issuedAt: string;
  method: AuthMethod;
  /** Correlation id for audit logging. */
  sessionId: string;
};

export type LoginCredentials = {
  email: string;
  password: string;
  remember: boolean;
};

export type LoginResult =
  | { ok: true; session: AuthSession }
  | { ok: false; error: string; code: AuthErrorCode };

export type AuthErrorCode =
  | "invalid_credentials"
  | "account_locked"
  | "account_suspended"
  | "demo_disabled"
  | "rate_limited"
  | "network"
  | "unknown";

export type AuthError = { code: AuthErrorCode; message: string };

/**
 * Security settings are owned by the Admin module (Platform Settings →
 * Security & Authentication) and read by the session service.
 */
export type SecuritySettings = {
  authenticationMethod: "password" | "sso" | "saml" | "oidc";
  demoLoginEnabled: boolean;
  sessionTimeoutMinutes: number;
  maxSessionDurationHours: number;
  expiryWarningMinutes: number;
  rememberMeEnabled: boolean;
  maxConcurrentSessions: number;
  failedLoginLimit: number;
  lockoutMinutes: number;
  passwordMinLength: number;
  passwordRequireSymbol: boolean;
  mfaRequired: boolean;
  ssoEnabled: boolean;
  automaticLogout: boolean;
};

export const defaultSecuritySettings: SecuritySettings = {
  authenticationMethod: "password",
  demoLoginEnabled: true,
  sessionTimeoutMinutes: 30,
  maxSessionDurationHours: 12,
  expiryWarningMinutes: 2,
  rememberMeEnabled: true,
  maxConcurrentSessions: 3,
  failedLoginLimit: 5,
  lockoutMinutes: 15,
  passwordMinLength: 12,
  passwordRequireSymbol: true,
  mfaRequired: false,
  ssoEnabled: true,
  automaticLogout: true,
};

/** The single demo account. Never used when a real adapter is configured. */
export const demoAccount = {
  email: "admin@admin.com",
  password: "admin",
  user: {
    id: "USR-DEMO-001",
    email: "admin@admin.com",
    fullName: "Anurag Chatterjee",
    role: "Super Administrator",
    roleId: "role-super-admin",
    department: "Platform",
    initials: "AC",
    avatarUrl: "/profile/anurag.jpg",
    accountStatus: "active" as const,
    mfaEnabled: false,
    lastLogin: "—",
  },
};

export function initialsFor(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
