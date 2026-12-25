"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { bookingErrorKey } from "@/lib/booking";

export async function requestBooking(
  courtId: string,
  startIso: string,
  phone: string,
  note: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (Number.isNaN(Date.parse(startIso))) return { ok: false, error: "bad_time" };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "login_required" };
  const { error } = await supabase.rpc("request_booking", {
    cid: courtId,
    start_at: startIso,
    phone: phone.trim().slice(0, 20),
    note: note.trim().slice(0, 300) || null,
  });
  if (error) return { ok: false, error: bookingErrorKey(error.message) };
  revalidatePath("/[locale]/venue/[id]", "page");
  revalidatePath("/[locale]/bookings", "page");
  return { ok: true };
}
