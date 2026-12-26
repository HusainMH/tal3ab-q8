"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getStaffRole } from "@/lib/data/staff";

type Result = { ok: boolean };

function refresh() {
  revalidatePath("/[locale]/admin/ads", "page");
  revalidatePath("/[locale]/home", "page");
  revalidatePath("/[locale]/directory", "page");
  revalidatePath("/[locale]/advertise", "page");
}

/**
 * Switch an ad on after payment. If it's still running, the months are added
 * to its end date; otherwise it starts now.
 */
export async function activateAd(id: string, months: number): Promise<Result> {
  if (!(await getStaffRole()) || !Number.isInteger(months) || months < 1 || months > 12) return { ok: false };
  const supabase = await createClient();
  const { data: ad } = await supabase.from("ads").select("status, ends_at").eq("id", id).single();
  if (!ad) return { ok: false };
  const now = new Date();
  const running = ad.status === "active" && ad.ends_at && new Date(ad.ends_at) > now;
  const from = running ? new Date(ad.ends_at as string) : now;
  const ends = new Date(from);
  ends.setMonth(ends.getMonth() + months);
  const { error } = await supabase
    .from("ads")
    .update({
      status: "active",
      ...(running ? {} : { starts_at: now.toISOString() }),
      ends_at: ends.toISOString(),
      review_note: null,
    })
    .eq("id", id);
  if (error) console.error("[admin] activate ad:", error.message);
  refresh();
  return { ok: !error };
}

export async function setAdStatus(id: string, status: "paused" | "rejected", note: string): Promise<Result> {
  if (!(await getStaffRole())) return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase
    .from("ads")
    .update({ status, review_note: note.trim().slice(0, 500) || null })
    .eq("id", id);
  if (error) console.error("[admin] ad status:", error.message);
  refresh();
  return { ok: !error };
}

export async function deleteAd(id: string): Promise<Result> {
  if (!(await getStaffRole())) return { ok: false };
  const supabase = await createClient();
  const { data, error } = await supabase.from("ads").delete().eq("id", id).select("image_path");
  if (error) console.error("[admin] delete ad:", error.message);
  const path = data?.[0]?.image_path as string | null | undefined;
  if (path) await supabase.storage.from("ads").remove([path]);
  refresh();
  return { ok: !error };
}
