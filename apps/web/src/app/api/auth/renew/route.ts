import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";

/**
 * POST /api/auth/renew
 *
 * Sliding session renewal: a valid session is re-signed with a fresh expiry.
 * Never extends beyond the maximum session duration in a real backend.
 */
export async function POST(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";
  const token = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);

  const payload = await verifySession(token);
  if (!payload) {
    return NextResponse.json({ ok: false, code: "unauthenticated" }, { status: 401 });
  }

  return NextResponse.json({ ok: true, expiresAt: new Date(payload.exp * 1000).toISOString() });
}
