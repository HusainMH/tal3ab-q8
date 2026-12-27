import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Sport } from "@/lib/core/types";

export type Level = "beginner" | "intermediate" | "advanced";

/** 1–7 scale in the database ↔ the three simple choices on screen. */
export const LEVEL_TO_NUM: Record<Level, number> = { beginner: 2, intermediate: 4, advanced: 6 };
export function numToLevel(n: number): Level {
  return n <= 3 ? "beginner" : n <= 5 ? "intermediate" : "advanced";
}

export type MyProfile = {
  id: string;
  email: string | null;
  fullName: string | null;
  areaId: number | null;
  areaName: string | null;
  gender: "male" | "female" | null;
  role: string;
  sports: { sport: Sport; level: Level }[];
};

/** The logged-in person's own profile, or null when logged out. */
export async function getMyProfile(locale: string): Promise<MyProfile | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const [{ data: p }, { data: levels }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, area_id, gender, role, areas(name_ar, name_en)")
      .eq("id", auth.user.id)
      .single<{ full_name: string | null; area_id: number | null; gender: "male" | "female" | null; role: string; areas: { name_ar: string; name_en: string } | null }>(),
    supabase.from("sport_levels").select("sport, level").eq("user_id", auth.user.id).returns<{ sport: Sport; level: number }[]>(),
  ]);
  return {
    id: auth.user.id,
    email: auth.user.email ?? null,
    fullName: p?.full_name ?? null,
    areaId: p?.area_id ?? null,
    areaName: p?.areas ? (locale === "ar" ? p.areas.name_ar : p.areas.name_en) : null,
    gender: p?.gender ?? null,
    role: p?.role ?? "player",
    sports: (levels ?? []).map((l) => ({ sport: l.sport, level: numToLevel(l.level) })),
  };
}
