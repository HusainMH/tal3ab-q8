import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { AdRow, PublicAd } from "@/lib/ads";

const COLS = "id, advertiser_id, title, body, image_path, link_url, whatsapp, contact_phone, notes, placement, status, starts_at, ends_at, review_note, created_at";

/** Live ads for a page ("home" or "directory"). Empty list if anything goes wrong. */
export async function getActiveAds(place: "home" | "directory"): Promise<PublicAd[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("active_ads", { place });
  if (error) console.error("[ads] active:", error.message);
  return (data as PublicAd[] | null) ?? [];
}

/** The logged-in person's own ads. */
export async function getMyAds(userId: string): Promise<AdRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ads")
    .select(COLS)
    .eq("advertiser_id", userId)
    .order("created_at", { ascending: false })
    .returns<AdRow[]>();
  if (error) console.error("[ads] mine:", error.message);
  return data ?? [];
}

/** Every ad, for the team (RLS only lets staff see them all). */
export async function getAllAds(): Promise<AdRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ads").select(COLS).order("created_at", { ascending: false }).returns<AdRow[]>();
  if (error) console.error("[ads] all:", error.message);
  return data ?? [];
}
