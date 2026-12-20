import "server-only";
import { areas as sampleAreas, pick } from "@/lib/demo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

type AreaRow = { id: number; name_en: string; name_ar: string };

/**
 * Kuwait's areas in the player's language.
 * Connected → read from the real database ("areas" table).
 * Not connected (or the database is unreachable) → use the sample list.
 */
export async function getAreaNames(locale: string): Promise<{ names: string[]; live: boolean }> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("areas")
      .select("id, name_en, name_ar")
      .order("id")
      .returns<AreaRow[]>();
    if (!error && data?.length) {
      return { names: data.map((a) => (locale === "ar" ? a.name_ar : a.name_en)), live: true };
    }
    console.error("[areas] falling back to sample list:", error?.message ?? "no rows");
  }
  return { names: sampleAreas.map((a) => pick(a, locale)), live: false };
}
