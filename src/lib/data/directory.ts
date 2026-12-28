import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  isTag,
  normalizeSearch,
  safeHttps,
  type Audience,
  type BookingLink,
  type Category,
  type ListingCard,
  type ListingDetail,
} from "@/lib/directory";

type Row = {
  slug: string;
  category: Category;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  sports: string[];
  audiences: Audience[];
  min_age: number | null;
  max_age: number | null;
  area_id: number | null;
  address: string | null;
  map_url: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  website: string | null;
  hours_ar: string | null;
  hours_en: string | null;
  price_note_ar: string | null;
  price_note_en: string | null;
  logo_url: string | null;
  verified: boolean;
  featured: boolean;
  is_sample: boolean;
  areas: { name_ar: string; name_en: string; lat?: number | null; lng?: number | null } | null;
};

const CARD_COLUMNS =
  "slug, category, name_ar, name_en, sports, audiences, min_age, max_age, area_id, verified, featured, is_sample, logo_url, price_note_ar, price_note_en, whatsapp, instagram, website, areas(name_ar, name_en, lat, lng)";

const pickLang = (locale: string, ar: string | null, en: string | null) => (locale === "ar" ? ar ?? en : en ?? ar);

function toCard(r: Row, locale: string): ListingCard {
  const name = pickLang(locale, r.name_ar, r.name_en) ?? "";
  const area = r.areas ? pickLang(locale, r.areas.name_ar, r.areas.name_en) : null;
  const tags = (r.sports ?? []).filter(isTag);
  return {
    slug: r.slug,
    category: r.category,
    name,
    area,
    areaId: r.area_id,
    tags,
    audiences: r.audiences ?? [],
    minAge: r.min_age,
    maxAge: r.max_age,
    verified: r.verified,
    featured: r.featured,
    isSample: r.is_sample,
    logo: safeHttps(r.logo_url),
    price: pickLang(locale, r.price_note_ar, r.price_note_en),
    whatsapp: r.whatsapp?.replace(/\D/g, "") || null,
    instagram: r.instagram?.replace(/^@/, "").trim() || null,
    website: safeHttps(r.website),
    lat: r.areas?.lat ?? null,
    lng: r.areas?.lng ?? null,
    // search both languages, so "padel" and "بادل" both work
    search: normalizeSearch([r.name_ar, r.name_en, r.areas?.name_ar, r.areas?.name_en, ...tags].filter(Boolean).join(" ")),
  };
}

/** All published listings (featured first). Returns null if the database can't be reached. */
export async function getListings(locale: string): Promise<ListingCard[] | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select(CARD_COLUMNS)
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("verified", { ascending: false })
    .order("name_en")
    .limit(500)
    .returns<Row[]>();
  if (error) {
    console.error("[directory] listings:", error.message);
    return null;
  }
  return data.map((r) => toCard(r, locale));
}

/** One published listing by its web-address name, or null. */
export async function getListing(slug: string, locale: string): Promise<ListingDetail | null> {
  if (!isSupabaseConfigured || !/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select(`${CARD_COLUMNS}, description_ar, description_en, address, map_url, phone, whatsapp, instagram, website, hours_ar, hours_en, price_note_ar, price_note_en, logo_url`)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle<Row>();
  if (error) console.error("[directory] listing:", error.message);
  if (!data) return null;
  return {
    ...toCard(data, locale),
    description: pickLang(locale, data.description_ar, data.description_en),
    hours: pickLang(locale, data.hours_ar, data.hours_en),
    priceNote: pickLang(locale, data.price_note_ar, data.price_note_en),
    address: data.address,
    mapUrl: safeHttps(data.map_url),
    phone: data.phone,
    whatsapp: data.whatsapp,
    instagram: data.instagram,
    website: safeHttps(data.website),
    logoUrl: safeHttps(data.logo_url),
  };
}

/** The "need to book a court?" links. */
export async function getBookingLinks(locale: string): Promise<BookingLink[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("booking_links")
    .select("id, name_ar, name_en, url")
    .eq("active", true)
    .order("sort")
    .returns<{ id: number; name_ar: string; name_en: string; url: string }[]>();
  if (error) {
    console.error("[directory] booking links:", error.message);
    return [];
  }
  return data.flatMap((l) => {
    const url = safeHttps(l.url);
    return url ? [{ id: l.id, name: locale === "ar" ? l.name_ar : l.name_en, url }] : [];
  });
}
