import { NextResponse, type NextRequest } from "next/server";

/**
 * The lead gate: until someone has given their name and MTN number, every shop
 * page redirects to /welcome. Admin pages are exempt so staff can sign in.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname === "/welcome" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api")
  ) {
    return NextResponse.next();
  }

  if (!request.cookies.get("mk_lead_phone")) {
    const url = request.nextUrl.clone();
    url.pathname = "/welcome";
    url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Everything except Next internals, the favicon and image files in /public.
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico)$).*)",
  ],
};
