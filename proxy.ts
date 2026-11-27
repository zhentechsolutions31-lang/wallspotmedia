import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic route protection (Next.js "proxy", formerly middleware).
 *
 * This only checks for the presence of the session cookie — it can't hit the
 * database here, and per the docs Proxy must not rely on shared modules. Real
 * authorization always happens in the Data Access Layer (lib/auth/dal.ts).
 */

const SESSION_COOKIE = "wpm_session";

const PROTECTED_PREFIXES = ["/dashboard", "/admin"];

// Pages an already-signed-in user shouldn't see.
const GUEST_ONLY_PAGES = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (hasSession && GUEST_ONLY_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|woff|woff2|ttf)$).*)",
  ],
};
