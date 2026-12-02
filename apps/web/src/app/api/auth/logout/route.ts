import { NextResponse } from "next/server";
import {
  LOGOUT_COOKIE,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifySession,
} from "@/lib/auth/session";

/**
 * POST /api/auth/logout
 *
 * Invalidates the session cookie. With a real backend this must also revoke
 * the server-side session and refresh tokens.
 */
export async function POST(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";
  const token = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);

  const payload = await verifySession(token);

  const response = NextResponse.json({ ok: true, revoked: Boolean(payload) });
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(0), maxAge: 0 });
  // Reason cookie lets /login explain why the user landed there.
  response.cookies.set(LOGOUT_COOKIE, "manual", {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 30,
  });
  return response;
}
