import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "nf_session";

const PUBLIC_PATHS = ["/login", "/logout"];
const PUBLIC_PREFIXES = ["/api/auth/", "/_next", "/profile/", "/favicon", "/icon.svg"];

/**
 * Server-side route protection.
 *
 * Checks only for cookie presence here — full signature verification happens in
 * the route handlers and the auth provider, because middleware runs on the Edge
 * runtime without access to the HMAC key material in every deployment target.
 *
 * This prevents protected HTML from being served to an unauthenticated client,
 * which is what causes the "flash of authenticated UI".
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (PUBLIC_PATHS.includes(pathname)) {
    // Authenticated users never see the login screen.
    if (pathname === "/login" && request.cookies.get(SESSION_COOKIE)?.value) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  // API routes answer for themselves (401/403) rather than being redirected,
  // so clients can handle unauthorised responses programmatically.
  if (pathname.startsWith("/api/")) {
    if (!request.cookies.get(SESSION_COOKIE)?.value) {
      return NextResponse.json(
        { ok: false, code: "unauthenticated", error: "Authentication required." },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  const session = request.cookies.get(SESSION_COOKIE)?.value;

  if (!session) {
    const url = new URL("/login", request.url);
    const requested = `${pathname}${search}`;
    // Only echo internal paths back to the login screen.
    if (requested.startsWith("/") && !requested.startsWith("//")) {
      url.searchParams.set("next", requested);
    }
    const response = NextResponse.redirect(url);
    // Ensure no protected HTML is cached for this client.
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Run on everything except static assets. API routes other than auth still
     * pass through (they return 401 themselves).
     */
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|profile/).*)",
  ],
};
