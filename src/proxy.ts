import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Optimistic route protection.
 *
 * This only checks that a session cookie is present so signed-out visitors are
 * sent to the login page quickly. It does NOT decide what a user may see:
 * every page, server action and data function re-checks the session and the
 * user's permissions on the server.
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/owner/:path*", "/clinic/:path*", "/admin/:path*", "/account/:path*"],
};
