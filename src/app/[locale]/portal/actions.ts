"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { bookingErrorKey, isCourtSport } from "@/lib/booking";

export type ActionResult = { ok: true } | { ok: false; error: string };

const text = (f: FormData, k: string, max: number) => {
  const v = String(f.get(k) ?? "").trim();
  return v ? v.slice(0, max) : null;
};

/** A court owner registers their venue and courts. It waits for the team's approval. */
export async function createVenue(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "login_required" };

  const nameAr = text(formData, "name_ar", 120);
  const nameEn = text(formData, "name_en", 120);
  if (!nameAr || nameAr.length < 2 || !nameEn || nameEn.length < 2) return { ok: false, error: "errName" };

  const phone = text(formData, "phone", 20);
  if (!phone || !/^\+?[0-9 ]{7,16}$/.test(phone)) return { ok: false, error: "errPhone" };
  const whatsapp = text(formData, "whatsapp", 20)?.replace(/[^0-9]/g, "") || null;
  if (whatsapp && !/^[0-9]{8,15}$/.test(whatsapp)) return { ok: false, error: "errWhatsapp" };
  const mapUrl = text(formData, "map_url", 500);
  if (mapUrl && !/^https:\/\//.test(mapUrl)) return { ok: false, error: "errLink" };

  const openHour = Number(formData.get("open_hour"));
  const closeHour = Number(formData.get("close_hour"));
  if (!Number.isInteger(openHour) || !Number.isInteger(closeHour) || openHour < 0 || closeHour > 24 || closeHour <= openHour)
    return { ok: false, error: "errHours" };

  // Courts come as court_name[], court_sport[], court_price[]
  const names = formData.getAll("court_name").map((v) => String(v).trim());
  const sports = formData.getAll("court_sport").map(String);
  const prices = formData.getAll("court_price").map((v) => Number(v));
  const courts = names
    .map((name, i) => ({ name: name.slice(0, 60), sport: sports[i], price_per_hour_kwd: prices[i] }))
    .filter((c) => c.name);
  if (!courts.length || courts.length > 20) return { ok: false, error: "errCourts" };
  if (courts.some((c) => !isCourtSport(c.sport) || !Number.isFinite(c.price_per_hour_kwd) || c.price_per_hour_kwd < 0 || c.price_per_hour_kwd > 1000))
    return { ok: false, error: "errCourts" };

  const areaRaw = String(formData.get("area_id") ?? "");
  const { data: venue, error } = await supabase
    .from("venues")
    .insert({
      owner_id: auth.user.id,
      status: "pending",
      name_ar: nameAr,
      name_en: nameEn,
      description_ar: text(formData, "description_ar", 1000),
      description_en: text(formData, "description_en", 1000),
      area_id: /^[0-9]+$/.test(areaRaw) ? Number(areaRaw) : null,
      address: text(formData, "address", 300),
      phone,
      whatsapp,
      map_url: mapUrl,
      open_hour: openHour,
      close_hour: closeHour,
      indoor: formData.get("indoor") === "on",
      air_conditioned: formData.get("air_conditioned") === "on",
      parking: formData.get("parking") === "on",
      showers: formData.get("showers") === "on",
    })
    .select("id")
    .single();
  if (error || !venue) {
    console.error("[portal] create venue:", error?.message);
    return { ok: false, error: "errSave" };
  }
  const { error: courtErr } = await supabase.from("courts").insert(courts.map((c) => ({ ...c, venue_id: venue.id })));
  if (courtErr) {
    console.error("[portal] create courts:", courtErr.message);
    await supabase.from("venues").delete().eq("id", venue.id); // don't leave a venue without courts
    return { ok: false, error: "errSave" };
  }
  revalidatePath("/[locale]/portal", "page");
  return { ok: true };
}

/** Owner confirms (accept = true) or declines a booking request. */
export async function respondBooking(bookingId: string, accept: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("respond_booking", { bid: bookingId, accept });
  if (error) return { ok: false, error: bookingErrorKey(error.message) };
  revalidatePath("/[locale]/portal", "page");
  return { ok: true };
}

/** Owner (or player) cancels a booking before it starts. */
export async function cancelBooking(bookingId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_booking", { bid: bookingId });
  if (error) return { ok: false, error: bookingErrorKey(error.message) };
  revalidatePath("/[locale]/portal", "page");
  revalidatePath("/[locale]/bookings", "page");
  return { ok: true };
}
