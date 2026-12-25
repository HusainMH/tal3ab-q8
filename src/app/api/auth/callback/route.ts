import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * The login link in the email lands here. We swap the one-time code for a
 * login session, then send the player on to where they were going.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const raw = url.searchParams.get("next") ?? "/ar/onboarding";
  // Only same-site paths, never "//evil.com".
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/ar/onboarding";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
    console.error("[auth] email link:", error.message);
  }
  return NextResponse.redirect(new URL("/ar/login?error=link", url.origin));
}
