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
  logo: string | null; // https only
  price: string | null;
  whatsapp: string | null; // digits only
  instagram: string | null; // handle, no @
  website: string | null; // https only
  lat: number | null;
  lng: number | null;
  search: string; // lower-case text used by the search box
};

/** Soft background behind the emoji (full class names so Tailwind keeps them). */
export const categorySoft: Record<Category, string> = {
  club: "bg-teal/15",
  academy: "bg-copper/15",
  crossfit: "bg-navy/10",
  martial_arts: "bg-navy-2/15",
  coach: "bg-peach/40",
  gym: "bg-teal/15",
};

/** Emoji for a place: its main sport if it has one, otherwise its category. */
const tagEmoji: Partial<Record<Tag, string>> = {
  football: "⚽", padel: "🎾", tennis: "🎾", swimming: "🏊", crossfit: "🏋️", yoga: "🧘",
  karate: "🥋", jiujitsu: "🥋", taekwondo: "🥋", boxing: "🥊", mma: "🥊", muaythai: "🥊",
  basketball: "🏀", volleyball: "🏐", handball: "🤾", athletics: "🏃", running: "🏃", cycling: "🚴",
  gymnastics: "🤸", shooting: "🎯", sailing: "⛵",
};
export function placeEmoji(category: Category, tags: Tag[]): string {
  if (category === "club" || category === "gym") return categoryEmoji[category];
  for (const t of tags) if (tagEmoji[t]) return tagEmoji[t]!;
  return categoryEmoji[category];
}

/** One emoji per category, used where a place has no logo yet. */
export const categoryEmoji: Record<Category, string> = {
  club: "🏟️",
  academy: "⚽",
  crossfit: "🏋️",
  martial_arts: "🥋",
  coach: "🧑‍🏫",
  gym: "💪",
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

/**
 * Makes search forgiving: "اوكسجين" finds "أوكسجين", "قاعه" finds "قاعة",
 * capitals and Arabic diacritics are ignored.
 */
export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g, "") // harakat, tatweel, accents
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[''`’]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Straight-line distance in km between two points (haversine). */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
