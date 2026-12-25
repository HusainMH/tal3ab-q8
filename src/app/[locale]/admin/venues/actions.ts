"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getStaffRole } from "@/lib/data/staff";

/** Approve (open for bookings) or suspend a venue. Admin + moderators; the database checks too. */
export async function reviewVenue(venueId: string, approve: boolean, note: string): Promise<{ ok: boolean }> {
  if (!(await getStaffRole())) return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_venue", { vid: venueId, approve, note: note.trim().slice(0, 500) || null });
  if (error) {
    console.error("[admin] review venue:", error.message);
    return { ok: false };
  }
  revalidatePath("/[locale]/admin/venues", "page");
  revalidatePath("/[locale]/courts", "page");
  return { ok: true };
}
