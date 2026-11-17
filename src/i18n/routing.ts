import { defineRouting } from "next-intl/routing";

// Arabic first (PRD §9), full English.
// URLs look like: /ar/home  and  /en/home
export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  // Always open in Arabic first; the player switches to English with one tap
  // (and the choice is remembered).
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];

export const rtlLocales: Locale[] = ["ar"];
export const dirFor = (locale: string) =>
  rtlLocales.includes(locale as Locale) ? "rtl" : "ltr";
