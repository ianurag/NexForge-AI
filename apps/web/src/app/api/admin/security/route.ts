import { NextResponse } from "next/server";
import {
  readServerSecuritySettings,
  writeServerSecuritySettings,
} from "@/lib/auth/server-settings";
import { defaultSecuritySettings, type SecuritySettings } from "@/lib/auth/types";

/**
 * Admin-managed security configuration.
 *
 * GET  — returns the active policy.
 * PUT  — persists a validated policy. In a real deployment this is an
 *        RBAC-protected endpoint that also pushes to the identity provider.
 */
export async function GET() {
  return NextResponse.json({ ok: true, settings: await readServerSecuritySettings() });
}

export async function PUT(request: Request) {
  let body: Partial<SecuritySettings> = {};
  try {
    body = (await request.json()) as Partial<SecuritySettings>;
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed payload" }, { status: 400 });
  }

  const merged: SecuritySettings = { ...defaultSecuritySettings, ...body };

  // Server-side validation: never accept nonsensical security values.
  const errors: string[] = [];
  if (!Number.isFinite(merged.sessionTimeoutMinutes) || merged.sessionTimeoutMinutes < 5) {
    errors.push("Session timeout must be at least 5 minutes.");
  }
  if (!Number.isFinite(merged.expiryWarningMinutes) || merged.expiryWarningMinutes < 1) {
    errors.push("Expiry warning must be at least 1 minute.");
  }
  if (merged.expiryWarningMinutes >= merged.sessionTimeoutMinutes) {
    errors.push("Expiry warning must be shorter than the session timeout.");
  }
  if (merged.failedLoginLimit < 1) errors.push("Failed login limit must be at least 1.");
  if (merged.passwordMinLength < 8) errors.push("Password minimum length must be at least 8.");

  if (errors.length) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  try {
    await writeServerSecuritySettings(merged);
    return NextResponse.json({ ok: true, settings: merged });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not persist security settings." },
      { status: 500 },
    );
  }
}
