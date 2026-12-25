// Shared words for the sports directory (safe to use on the server and in the browser).

export const CATEGORIES = ["club", "academy", "crossfit", "martial_arts", "coach", "gym"] as const;
export type Category = (typeof CATEGORIES)[number];

export const AUDIENCES = ["family", "kids", "women", "men"] as const;
export type Audience = (typeof AUDIENCES)[number];

/** Sport tags a listing can have. Each one has a label in messages → "tags". */
export const TAGS = [
  "football", "padel", "tennis", "swimming", "fitness", "crossfit", "yoga", "karate", "jiujitsu",
  "boxing", "taekwondo", "mma", "muaythai", "basketball", "volleyball", "handball", "athletics", "running", "cycling",
  "gymnastics", "shooting", "sailing", "pentathlon",
] as const;
export type Tag = (typeof TAGS)[number];
export const isTag = (s: string): s is Tag => (TAGS as readonly string[]).includes(s);
export const isCategory = (s: string | undefined): s is Category => (CATEGORIES as readonly string[]).includes(s ?? "");

/** Colour strip per category on the cards (brand colours). */
export const categoryColour: Record<Category, string> = {
  club: "bg-teal",
  academy: "bg-copper",
  crossfit: "bg-navy",
  martial_arts: "bg-navy-2",
  coach: "bg-peach",
  gym: "bg-teal",
};

/** One listing, already in the visitor's language. */
export type ListingCard = {
  slug: string;
  category: Category;
  name: string;
  area: string | null;
  areaId: number | null;
  tags: Tag[];
  audiences: Audience[];
  minAge: number | null;
  maxAge: number | null;
  verified: boolean;
  featured: boolean;
  isSample: boolean;
  search: string; // lower-case text used by the search box
};

export type ListingDetail = ListingCard & {
  description: string | null;
  hours: string | null;
  priceNote: string | null;
  address: string | null;
  mapUrl: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  website: string | null;
  logoUrl: string | null;
};

export type BookingLink = { id: number; name: string; url: string };

/** Only allow https links coming from the database (defence in depth — the DB checks too). */
export function safeHttps(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
