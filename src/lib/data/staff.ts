import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type StaffRole = "admin" | "moderator";

/** Is the logged-in person the owner (admin) or a moderator? Returns their role, or null. */
export async function getStaffRole(): Promise<StaffRole | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .maybeSingle<{ role: string }>();
  return data?.role === "admin" || data?.role === "moderator" ? data.role : null;
}
