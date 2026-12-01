import { NextResponse, type NextRequest } from "next/server";

/**
 * Search engines, social scrapers and the SEO endpoints themselves must be able
 * to read the shop; the lead gate only applies to real visitors.
 */
const CRAWLER =
  /googlebot|google-inspectiontool|bingbot|duckduckbot|slurp|baiduspider|yandex|applebot|petalbot|semrushbot|ahrefsbot|mj12bot|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|discordbot|pinterestbot|redditbot/i;

const PUBLIC_PATHS = new Set([
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.webmanifest",
  "/icon.png",
  "/apple-icon.png",
  "/og.jpg",
]);

/**
 * The lead gate: until someone has given their name and MTN number, every shop
 * page redirects to /welcome. Admin pages are exempt so staff can sign in.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userAgent = request.headers.get("user-agent") ?? "";

  if (
    pathname === "/welcome" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    PUBLIC_PATHS.has(pathname) ||
    CRAWLER.test(userAgent)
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
