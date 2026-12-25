/**
 * Keeps a left-to-right snippet ("5×5", "3–4", "+965") in the right order
 * inside Arabic sentences (Unicode "isolate" marks — invisible on screen).
 */
export const ltr = (s: string) => `⁦${s}⁩`;

/** "5v5" → "5×5" (the brand guide's style) */
export const formatFormat = (f: string) => ltr(f.replace("v", "×"));

/** [3, 4] → "3–4" */
export const formatRange = ([a, b]: [number, number]) => ltr(`${a}–${b}`);

/** Dates in Kuwait time, in the player's language: "اليوم ٨:٣٠ م" or "الجمعة ٢٦ ديسمبر | ٨:٣٠ م". */
const TZ = "Asia/Kuwait";
const intlLocale = (locale: string) => (locale === "ar" ? "ar-KW" : "en-GB");

function kuwaitDayNumber(d: Date) {
  return Math.floor((d.getTime() + 3 * 3600_000) / 86_400_000);
}

export function formatTime(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-KW" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  }).format(new Date(iso));
}

export function formatWhen(iso: string, locale: string, now = new Date()) {
  const d = new Date(iso);
  const diff = kuwaitDayNumber(d) - kuwaitDayNumber(now);
  const time = formatTime(iso, locale);
  if (diff === 0) return `${locale === "ar" ? "اليوم" : "Today"} ${time}`;
  // Any other day: day name + date, e.g. "الجمعة ٢٦ ديسمبر | ٧:٠٠ م"
  const day = new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: TZ,
  }).format(d);
  return `${day} | ${time}`;
}

/** "20:00" → "8:00 PM" / "٨:٠٠ م" */
export function formatClock(hhmm: string, locale: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return formatTime(new Date(Date.UTC(2026, 0, 1, h - 3, m)).toISOString(), locale);
}

/** "السبت، ٢٦ ديسمبر" / "Saturday, 26 Dec" — a day heading in Kuwait time. */
export function formatDay(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-KW" : "en-GB", {
    timeZone: "Asia/Kuwait",
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}
