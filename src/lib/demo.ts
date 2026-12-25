/**
 * SAMPLE DATA — used while Supabase isn't connected, so every screen can be
 * seen and tested. Each function here will be swapped for a real Supabase
 * query (same shape), so the pages don't need to change.
 */
import type { Sport } from "./core/types";

export type T = { en: string; ar: string };
export const pick = (t: T, locale: string) => (locale === "ar" ? t.ar : t.en);

/** A time in Kuwait (UTC+3, no daylight saving) `days` from today. */
function kuwaitTime(days: number, hour: number, minute = 0) {
  const now = new Date();
  const kw = new Date(now.getTime() + 3 * 3600_000);
  const d = Date.UTC(kw.getUTCFullYear(), kw.getUTCMonth(), kw.getUTCDate() + days, hour - 3, minute);
  return new Date(d).toISOString();
}
/** Rounded to the next half hour, `h` hours from now — so "tonight" samples are never in the past. */
function hoursFromNow(h: number) {
  const step = 30 * 60_000;
  return new Date(Math.ceil((Date.now() + h * 3600_000) / step) * step).toISOString();
}
function nextWeekday(weekday: number, hour: number, minute = 0) {
  const kwDay = new Date(Date.now() + 3 * 3600_000).getUTCDay();
  return kuwaitTime(((weekday - kwDay + 7) % 7) || 7, hour, minute);
}

export type Level = "beginner" | "intermediate" | "advanced";

export type Match = {
  id: string;
  sport: Sport;
  title: T;
  format: string; // "5v5"
  levelText?: Level;
  levelRange?: [number, number];
  venueId: string;
  venue: T;
  area: T;
  startsAt: string;
  totalSpots: number;
  taken: number;
  pricePerPlayer: number;
  womenOnly: boolean;
  organiser: { name: string; reliability: number };
};

export const matches: Match[] = [
  {
    id: "m1",
    sport: "football",
    title: { en: "Friday Football", ar: "كرة قدم الجمعة" },
    format: "5v5",
    levelText: "intermediate",
    venueId: "v1",
    venue: { en: "Salmiya Sports Park", ar: "مجمع السالمية الرياضي" },
    area: { en: "Salmiya", ar: "السالمية" },
    startsAt: hoursFromNow(3),
    totalSpots: 10,
    taken: 8,
    pricePerPlayer: 3.5,
    womenOnly: false,
    organiser: { name: "Fahad M.", reliability: 95 },
  },
  {
    id: "m2",
    sport: "padel",
    title: { en: "Open padel", ar: "بادل مفتوح" },
    format: "2v2",
    levelRange: [3, 4],
    venueId: "v2",
    venue: { en: "Mishref Indoor Court", ar: "ملعب مشرف المغطى" },
    area: { en: "Mishref", ar: "مشرف" },
    startsAt: kuwaitTime(1, 19, 0),
    totalSpots: 4,
    taken: 3,
    pricePerPlayer: 5,
    womenOnly: false,
    organiser: { name: "Noura A.", reliability: 98 },
  },
  {
    id: "m3",
    sport: "padel",
    title: { en: "Ladies padel night", ar: "بادل للسيدات" },
    format: "2v2",
    levelRange: [2, 3],
    venueId: "v2",
    venue: { en: "Mishref Indoor Court", ar: "ملعب مشرف المغطى" },
    area: { en: "Mishref", ar: "مشرف" },
    startsAt: kuwaitTime(2, 21, 0),
    totalSpots: 4,
    taken: 2,
    pricePerPlayer: 4.5,
    womenOnly: true,
    organiser: { name: "Sara K.", reliability: 100 },
  },
];

export type Group = {
  id: string;
  sport: "running" | "cycling";
  name: T;
  place: T;
  distanceKm: number;
  nextAt: string;
  going: number;
  womenOnly: boolean;
  about: T;
};

export const groups: Group[] = [
  {
    id: "g1",
    sport: "running",
    name: { en: "Kuwait Run Club", ar: "نادي الكويت للجري" },
    place: { en: "Marina Crescent", ar: "مارينا كريسنت" },
    distanceKm: 5,
    nextAt: nextWeekday(5, 6, 0),
    going: 24,
    womenOnly: false,
    about: { en: "Easy 5 km along the sea, every Friday. All paces welcome.", ar: "٥ كم على البحر كل جمعة. كل السرعات حياها." },
  },
  {
    id: "g2",
    sport: "cycling",
    name: { en: "Sunrise Cycling", ar: "دراجات الشروق" },
    place: { en: "Messila", ar: "المسيلة" },
    distanceKm: 30,
    nextAt: nextWeekday(6, 5, 30),
    going: 16,
    womenOnly: false,
    about: { en: "Dawn ride with a support car. Helmet required.", ar: "طلعة الفجر مع سيارة دعم. الخوذة إلزامية." },
  },
  {
    id: "g3",
    sport: "running",
    name: { en: "Women Run Together", ar: "نركض سوا — للسيدات" },
    place: { en: "Salmiya", ar: "السالمية" },
    distanceKm: 3,
    nextAt: nextWeekday(1, 18, 0),
    going: 12,
    womenOnly: true,
    about: { en: "A friendly 3 km for women of every level.", ar: "٣ كم ودية للسيدات من كل المستويات." },
  },
];

export type Venue = {
  id: string;
  name: T;
  sport: Sport;
  facilities: ("indoor" | "outdoor" | "parking" | "ac" | "showers")[];
  slots: { time: string; price: number; booked: boolean }[];
};

export const venues: Venue[] = [
  {
    id: "v1",
    name: { en: "Salmiya Sports Park", ar: "مجمع السالمية الرياضي" },
    sport: "football",
    facilities: ["indoor", "parking", "ac"],
    slots: [
      { time: "18:00", price: 20, booked: false },
      { time: "19:00", price: 20, booked: true },
      { time: "20:00", price: 25, booked: false },
      { time: "21:00", price: 25, booked: false },
    ],
  },
  {
    id: "v2",
    name: { en: "Mishref Indoor Court", ar: "ملعب مشرف المغطى" },
    sport: "padel",
    facilities: ["indoor", "ac", "showers", "parking"],
    slots: [
      { time: "17:00", price: 12, booked: false },
      { time: "18:00", price: 14, booked: false },
      { time: "19:00", price: 16, booked: true },
      { time: "20:00", price: 16, booked: false },
    ],
  },
];

export const coaches = [
  { id: "c1", name: { en: "Coach Yousef", ar: "الكوتش يوسف" }, speciality: { en: "Strength", ar: "قوة" }, area: { en: "Hawalli", ar: "حولي" }, price: 20, female: false },
  { id: "c2", name: { en: "Coach Sara", ar: "الكوتش سارة" }, speciality: { en: "Running", ar: "جري" }, area: { en: "Salmiya", ar: "السالمية" }, price: 25, female: true },
  { id: "c3", name: { en: "Coach Ahmed", ar: "الكوتش أحمد" }, speciality: { en: "Football", ar: "كرة قدم" }, area: { en: "Kuwait City", ar: "مدينة الكويت" }, price: 18, female: false },
];

export const me = {
  name: "Fahad M.",
  initials: "FM",
  area: { en: "Salmiya", ar: "السالمية" },
  mainSport: "football" as Sport,
  matchesPlayed: 24,
  attended: 23,
  noShows: 1,
  footballLevel: "intermediate" as Level,
  padelLevel: 3,
};

export const venueToday = {
  bookings: 8,
  occupancy: 62,
  calendar: [
    { time: "17:00", booked: true },
    { time: "18:00", booked: false },
    { time: "19:00", booked: true },
    { time: "20:00", booked: true },
    { time: "21:00", booked: false },
    { time: "22:00", booked: true },
  ],
};

/** Kuwait's areas — same list as supabase/seed.sql */
export const areas: T[] = [
  { en: "Salmiya", ar: "السالمية" }, { en: "Hawalli", ar: "حولي" }, { en: "Jabriya", ar: "الجابرية" },
  { en: "Mishref", ar: "مشرف" }, { en: "Bayan", ar: "بيان" }, { en: "Rumaithiya", ar: "الرميثية" },
  { en: "Kuwait City", ar: "مدينة الكويت" }, { en: "Shuwaikh", ar: "الشويخ" }, { en: "Kaifan", ar: "كيفان" },
  { en: "Farwaniya", ar: "الفروانية" }, { en: "Khaitan", ar: "خيطان" }, { en: "Sabah Al-Salem", ar: "صباح السالم" },
  { en: "Messila", ar: "المسيلة" }, { en: "Fintas", ar: "الفنطاس" }, { en: "Mahboula", ar: "المهبولة" },
  { en: "Abu Halifa", ar: "أبو حليفة" }, { en: "Mangaf", ar: "المنقف" }, { en: "Sabah Al-Ahmad", ar: "صباح الأحمد" },
  { en: "Al-Khiran", ar: "الخيران" }, { en: "Jahra", ar: "الجهراء" },
];

export const getMatch = (id: string) => matches.find((m) => m.id === id);
export const getVenue = (id: string) => venues.find((v) => v.id === id);
export const getGroup = (id: string) => groups.find((g) => g.id === id);
