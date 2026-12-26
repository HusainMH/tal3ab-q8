import { supabaseUrl } from "@/lib/supabase/config";

/** Price of one slider ad, per month (paid by hand to the team). */
export const AD_PRICE_KWD = 20;
export const AD_PLACEMENTS = ["all", "home", "directory"] as const;
export type AdPlacement = (typeof AD_PLACEMENTS)[number];
export type AdStatus = "pending" | "active" | "paused" | "rejected";

/** What the public slider shows (no phone numbers or notes). */
export type PublicAd = {
  id: string;
  title: string;
  body: string | null;
  image_path: string | null;
  link_url: string | null;
  whatsapp: string | null;
};

/** The full row, for the advertiser and the team. */
export type AdRow = PublicAd & {
  advertiser_id: string | null;
  contact_phone: string;
  notes: string | null;
  placement: AdPlacement;
  status: AdStatus;
  starts_at: string | null;
  ends_at: string | null;
  review_note: string | null;
  created_at: string;
};

/** Picture address in the public "ads" storage bucket. */
export function adImageUrl(path: string | null): string | null {
  if (!path || !supabaseUrl) return null;
  return `${supabaseUrl}/storage/v1/object/public/ads/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** Where tapping the ad goes: its link, else its WhatsApp, else nowhere. */
export function adHref(ad: Pick<PublicAd, "link_url" | "whatsapp">): string | null {
  if (ad.link_url && /^https:\/\//.test(ad.link_url)) return ad.link_url;
  if (ad.whatsapp) return `https://wa.me/${ad.whatsapp}`;
  return null;
}

/** Is an active ad showing right now? */
export function isLive(ad: Pick<AdRow, "status" | "starts_at" | "ends_at">, now = Date.now()): boolean {
  return (
    ad.status === "active" &&
    !!ad.starts_at &&
    !!ad.ends_at &&
    Date.parse(ad.starts_at) <= now &&
    Date.parse(ad.ends_at) > now
  );
}
