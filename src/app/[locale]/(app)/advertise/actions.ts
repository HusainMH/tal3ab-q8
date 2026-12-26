"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { AD_PLACEMENTS } from "@/lib/ads";

export type AdResult = { ok: true } | { ok: false; error: string };

const text = (f: FormData, k: string, max: number) => {
  const v = String(f.get(k) ?? "").trim();
  return v ? v.slice(0, max) : null;
};

/** Send an ad for review. It stays "pending" until the team takes payment and switches it on. */
export async function submitAd(formData: FormData): Promise<AdResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "login_required" };

  const title = text(formData, "title", 80);
  if (!title || title.length < 2) return { ok: false, error: "errTitle" };
  const body = text(formData, "body", 160);
  const phone = text(formData, "contact_phone", 20);
  if (!phone || !/^\+?[0-9 ]{7,16}$/.test(phone)) return { ok: false, error: "errPhone" };
  const link = text(formData, "link_url", 500);
  if (link && !/^https:\/\//.test(link)) return { ok: false, error: "errLink" };
  const whatsapp = text(formData, "whatsapp", 20)?.replace(/[^0-9]/g, "") || null;
  if (whatsapp && !/^[0-9]{8,15}$/.test(whatsapp)) return { ok: false, error: "errWhatsapp" };
  const placement = String(formData.get("placement") ?? "all");
  if (!(AD_PLACEMENTS as readonly string[]).includes(placement)) return { ok: false, error: "errSave" };
  const image = text(formData, "image_path", 140);
  // The picture must be in the sender's own folder (the database checks the shape too).
  if (image && !image.startsWith(`${auth.user.id}/`)) return { ok: false, error: "errImage" };

  const { error } = await supabase.from("ads").insert({
    advertiser_id: auth.user.id,
    title,
    body,
    image_path: image,
    link_url: link,
    whatsapp,
    contact_phone: phone,
    notes: text(formData, "notes", 500),
    placement,
  });
  if (error) {
    console.error("[ads] submit:", error.message);
    return { ok: false, error: error.message.includes("too_many_pending") ? "errTooMany" : "errSave" };
  }
  revalidatePath("/[locale]/advertise", "page");
  revalidatePath("/[locale]/admin/ads", "page");
  return { ok: true };
}

/** Take back an ad that hasn't been switched on yet. */
export async function withdrawAd(id: string): Promise<AdResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "login_required" };
  const { data, error } = await supabase.from("ads").delete().eq("id", id).eq("status", "pending").select("image_path");
  if (error || !data?.length) return { ok: false, error: "errSave" };
  const path = data[0].image_path as string | null;
  if (path) await supabase.storage.from("ads").remove([path]);
  revalidatePath("/[locale]/advertise", "page");
  return { ok: true };
}
