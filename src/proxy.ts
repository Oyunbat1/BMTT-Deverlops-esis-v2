import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic check only: no session cookie → straight to /signin, before any
 * protected page renders. The real check (signature, expiry, role) stays in
 * requireUser / requireStaff on the server.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has("esis_session")) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const url = new URL("/signin", request.url);
  url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/console/:path*"],
};
