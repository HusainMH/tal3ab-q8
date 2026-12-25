import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type CourtRow = { id: string; sport: string; name: string; price_per_hour_kwd: number };
export type VenueRow = {
  id: string;
  owner_id: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  area_id: number | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  map_url: string | null;
  open_hour: number;
  close_hour: number;
  indoor: boolean;
  air_conditioned: boolean;
  parking: boolean;
  showers: boolean;
  status: "pending" | "verified" | "suspended";
  review_note: string | null;
  created_at: string;
  areas: { name_ar: string; name_en: string } | null;
  courts: CourtRow[];
};

const VENUE_COLUMNS =
  "id, owner_id, name_ar, name_en, description_ar, description_en, area_id, address, phone, whatsapp, map_url, open_hour, close_hour, indoor, air_conditioned, parking, showers, status, review_note, created_at, areas(name_ar, name_en), courts(id, sport, name, price_per_hour_kwd)";

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s);

export async function currentUserId(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

/** Approved venues that take bookings through TAL3AB. */
export async function getBookableVenues(): Promise<VenueRow[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("venues")
    .select(VENUE_COLUMNS)
    .eq("status", "verified")
    .order("created_at")
    .returns<VenueRow[]>();
  if (error) console.error("[venues] list:", error.message);
  return data ?? [];
}

/** One venue (RLS decides who may see a non-approved one). */
export async function getVenue(id: string): Promise<VenueRow | null> {
  if (!isSupabaseConfigured || !isUuid(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("venues").select(VENUE_COLUMNS).eq("id", id).maybeSingle<VenueRow>();
  return data;
}

/** The venues the logged-in person owns. */
export async function getMyVenues(userId: string): Promise<VenueRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("venues")
    .select(VENUE_COLUMNS)
    .eq("owner_id", userId)
    .order("created_at")
    .returns<VenueRow[]>();
  return data ?? [];
}

export type OwnerBooking = {
  id: string;
  starts_at: string;
  status: "held" | "confirmed" | "cancelled" | "blocked";
  total_kwd: number;
  player_phone: string | null;
  player_note: string | null;
  courts: { name: string; sport: string; venue_id: string } | null;
  profiles: { full_name: string | null } | null;
};

/** Upcoming bookings on the owner's courts (RLS: owners see their own courts only). */
export async function getOwnerBookings(venueIds: string[]): Promise<OwnerBooking[]> {
  if (!venueIds.length) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("id, starts_at, status, total_kwd, player_phone, player_note, courts!inner(name, sport, venue_id), profiles(full_name)")
    .in("courts.venue_id", venueIds)
    .neq("status", "blocked")
    .gte("starts_at", new Date(Date.now() - 6 * 3600_000).toISOString())
    .order("starts_at")
    .limit(200)
    .returns<OwnerBooking[]>();
  if (error) console.error("[venues] owner bookings:", error.message);
  return data ?? [];
}

export type MyBooking = {
  id: string;
  starts_at: string;
  status: "held" | "confirmed" | "cancelled";
  total_kwd: number;
  court_name: string;
  sport: string;
  venue_id: string;
  venue_name_ar: string;
  venue_name_en: string;
  venue_phone: string | null;
  venue_whatsapp: string | null;
  venue_map_url: string | null;
};

export async function getMyBookings(): Promise<MyBooking[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_bookings");
  if (error) console.error("[venues] my bookings:", error.message);
  return (data as MyBooking[] | null) ?? [];
}
