import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { refreshSession } from "@/lib/supabase/session";
import { isLoginRequired } from "@/lib/supabase/config";

/**
 * The "bouncer at the door". Runs before every page:
 *  1. picks the language (/ar or /en)
 *  2. keeps the player logged in
 *  3. sends logged-out visitors to the login page for private areas
 */
const handleI18n = createIntlMiddleware(routing);

// Pages you must be logged in to see (anyone can browse home/discover/groups).
const PRIVATE = ["/me", "/bookings", "/onboarding", "/portal", "/admin"];
// Early design screens that still show made-up data. Hidden until they are built for real.
const RETIRED = ["/discover", "/groups", "/group", "/activity", "/coaches", "/create", "/match", "/pay"];

export default async function proxy(request: NextRequest) {
  const response = handleI18n(request);
  const user = await refreshSession(request, response);

  const [, locale, ...rest] = request.nextUrl.pathname.split("/");
  const path = "/" + rest.join("/");
  const isPrivate = PRIVATE.some((p) => path === p || path.startsWith(p + "/"));

  if (RETIRED.some((p) => path === p || path.startsWith(p + "/"))) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/home`;
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (isPrivate && isLoginRequired && !user) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/login`;
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // Skip API routes, Next.js internals and files like icon.svg
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
