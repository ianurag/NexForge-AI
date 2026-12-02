import { NextResponse } from "next/server";

/**
 * Shared cookie + response helpers for the session route handlers.
 *
 * The demo adapter issues an HMAC-signed, HttpOnly, SameSite=Lax cookie.
 * A production adapter would set an opaque session id issued by the identity
 * provider and store nothing but that id in the cookie.
 */

export const SESSION_COOKIE = "nf_session";
export const LOGOUT_COOKIE = "nf_logout_reason";

const encoder = new TextEncoder();

/** Derived from the environment; falls back to a build-local demo secret. */
function secret() {
  return process.env.AUTH_SESSION_SECRET ?? "nf-demo-session-secret-do-not-use-in-production";
}

async function key() {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export type SignedPayload = {
  sub: string;
  email: string;
  name: string;
  role: string;
  roleId: string;
  iat: number;
  exp: number;
  method: string;
  sid: string;
};

function base64UrlEncode(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), "="));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export async function signSession(payload: SignedPayload) {
  const body = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await key(), encoder.encode(body));
  return `${body}.${base64UrlEncode(new Uint8Array(signature))}`;
}

export async function verifySession(token: string | undefined | null) {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await key(),
      base64UrlDecode(signature),
      encoder.encode(body),
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(body))) as SignedPayload;
    if (!payload.exp || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function jsonError(message: string, status: number, code: string) {
  return NextResponse.json({ ok: false, error: message, code }, { status });
}

/**
 * Tracks failed attempts per email in memory. A real deployment must use a
 * shared store; this exists so the lockout policy is demonstrable.
 */
const attempts = new Map<string, { count: number; lockedUntil: number }>();

export function registerFailure(email: string, limit: number, lockoutMinutes: number) {
  const keyName = email.toLowerCase();
  const current = attempts.get(keyName) ?? { count: 0, lockedUntil: 0 };
  const next = { ...current, count: current.count + 1 };

  // Lock on the attempt that reaches the limit, and keep the counter so the
  // caller can report the correct remaining value before that point.
  if (next.count >= limit) {
    next.lockedUntil = Date.now() + lockoutMinutes * 60_000;
  }

  attempts.set(keyName, next);
  return next;
}

export function isLocked(email: string) {
  const entry = attempts.get(email.toLowerCase());
  if (!entry?.lockedUntil) return false;
  if (entry.lockedUntil < Date.now()) {
    attempts.delete(email.toLowerCase());
    return false;
  }
  return true;
}

export function clearFailures(email: string) {
  attempts.delete(email.toLowerCase());
}
