import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";

/**
 * GET /api/auth/session
 *
 * Returns the current session or 401. The auth provider calls this on mount
 * so a refresh revalidates against the signed cookie rather than trusting
 * cached client state.
 */
export async function GET(request: Request) {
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

  return NextResponse.json({
    ok: true,
    session: {
      user: {
        id: payload.sub,
        email: payload.email,
        fullName: payload.name,
        role: payload.role,
        roleId: payload.roleId,
        department: "Platform",
        initials: payload.name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase() ?? "")
          .join(""),
        avatarUrl: "/avatars/anurag.jpg",
        accountStatus: "active",
        mfaEnabled: false,
        lastLogin: "—",
      },
      expiresAt: new Date(payload.exp * 1000).toISOString(),
      warnAt: new Date(payload.exp * 1000 - 2 * 60_000).toISOString(),
      issuedAt: new Date(payload.iat * 1000).toISOString(),
      method: payload.method,
      sessionId: payload.sid,
    },
  });
}
