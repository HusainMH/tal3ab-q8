"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { SPORTS, type Sport } from "@/lib/core/types";
import { LEVEL_TO_NUM, type Level } from "@/lib/data/profile";

export type ProfileResult = { ok: true } | { ok: false; error: string };

/** Save name, area, gender and sports for the logged-in person. */
export async function saveProfile(input: {
  fullName: string;
  areaId: number | null;
  gender: "male" | "female" | null;
  sports: Sport[];
  level: Level;
}): Promise<ProfileResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "login_required" };

  const name = input.fullName.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 60) return { ok: false, error: "errName" };
  if (input.areaId !== null && !Number.isInteger(input.areaId)) return { ok: false, error: "errSave" };
  if (input.gender !== null && input.gender !== "male" && input.gender !== "female") return { ok: false, error: "errSave" };
  const sports = input.sports.filter((s) => (SPORTS as readonly string[]).includes(s));
  if (!sports.length) return { ok: false, error: "pickOne" };
  const level = LEVEL_TO_NUM[input.level];
  if (!level) return { ok: false, error: "errSave" };

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: name, area_id: input.areaId, gender: input.gender })
    .eq("id", auth.user.id);
  if (error) {
    console.error("[profile] save:", error.message);
    return { ok: false, error: "errSave" };
  }

  // Keep the chosen sports; remove the ones they un-ticked.
  const { error: delErr } = await supabase
    .from("sport_levels")
    .delete()
    .eq("user_id", auth.user.id)
    .not("sport", "in", `(${sports.join(",")})`);
  const { error: upErr } = await supabase
    .from("sport_levels")
    .upsert(sports.map((sport) => ({ user_id: auth.user.id, sport, level })), { onConflict: "user_id,sport" });
  if (delErr || upErr) console.error("[profile] sports:", delErr?.message ?? upErr?.message);

  revalidatePath("/[locale]/me", "page");
  return { ok: true };
}
