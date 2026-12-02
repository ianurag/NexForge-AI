import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  clearFailures,
  isLocked,
  jsonError,
  registerFailure,
  sessionCookieOptions,
  signSession,
} from "@/lib/auth/session";
import { demoAccount } from "@/lib/auth/types";
import { readServerSecuritySettings } from "@/lib/auth/server-settings";

/**
 * POST /api/auth/login
 *
 * Demo authentication adapter. This is explicitly NOT production security:
 * it validates a single in-repo demo account and issues a signed demo
 * session. Replace the credential check with the identity provider call and
 * keep the response contract identical.
 *
 * Credentials are never logged and never persisted.
 */
export async function POST(request: Request) {
  let body: { email?: string; password?: string; remember?: boolean } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError("Malformed request.", 400, "bad_request");
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const remember = Boolean(body.remember);
  // The Admin module owns this policy; read it per request.
  const settings = await readServerSecuritySettings();

  if (!settings.demoLoginEnabled) {
    return jsonError(
      "Demo sign-in is disabled. Use your organisation's SSO provider.",
      403,
      "demo_disabled",
    );
  }

  if (isLocked(email)) {
    return jsonError(
      `Too many failed attempts. Try again in ${settings.lockoutMinutes} minutes.`,
      429,
      "account_locked",
    );
  }

  if (!email || !password) {
    return jsonError("Enter your email and password to continue.", 400, "invalid_credentials");
  }

  const matches =
    email === demoAccount.email && password === demoAccount.password;

  if (!matches) {
    const next = registerFailure(email, settings.failedLoginLimit, settings.lockoutMinutes);
    const remaining = settings.failedLoginLimit - next.count;

    if (remaining <= 0) {
      // The attempt that reaches the limit locks the account immediately.
      return jsonError(
        `Account locked for ${settings.lockoutMinutes} minutes after too many failed attempts.`,
        429,
        "account_locked",
      );
    }

    return jsonError(
      `Those credentials don't match. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
      401,
      "invalid_credentials",
    );
  }

  if (demoAccount.user.accountStatus !== "active") {
    return jsonError("This account is not active.", 403, "account_suspended");
  }

  clearFailures(email);

  const ttlMinutes = remember
    ? Math.max(settings.sessionTimeoutMinutes, settings.maxSessionDurationHours * 60)
    : settings.sessionTimeoutMinutes;

  const now = Date.now();
  const payload = {
    sub: demoAccount.user.id,
    email: demoAccount.user.email,
    name: demoAccount.user.fullName,
    role: demoAccount.user.role,
    roleId: demoAccount.user.roleId,
    iat: Math.floor(now / 1000),
    exp: Math.floor((now + ttlMinutes * 60_000) / 1000),
    method: "password",
    sid: crypto.randomUUID(),
  };

  const token = await signSession(payload);

  const response = NextResponse.json({
    ok: true,
    sessionId: payload.sid,
  });

  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(ttlMinutes * 60));
  return response;
}
