"use client";

import { useTranslations } from "next-intl";
import { ltr } from "@/lib/format";

/** "العمر ٥–١٤" / "من عمر ٨" / "لين عمر ١٦" — or nothing. */
export function useAgeLabel() {
  const t = useTranslations("directory");
  return (min: number | null, max: number | null) => {
    if (min != null && max != null) return t("agesRange", { range: ltr(`${min}–${max}`) });
    if (min != null) return t("agesFrom", { min });
    if (max != null) return t("agesTo", { max });
    return null;
  };
}

export function VerifiedBadge() {
  const t = useTranslations("directory");
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal/10 px-2 py-0.5 text-[11px] font-black text-teal">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
        <path d="M5 12.5 10 17l9-10" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {t("verified")}
    </span>
  );
}

export function FeaturedBadge() {
  const t = useTranslations("directory");
  return (
    <span className="shrink-0 rounded-full bg-copper px-2 py-0.5 text-[11px] font-black text-white">
      ★ {t("featured")}
    </span>
  );
}

export function SampleBadge() {
  const t = useTranslations("directory");
  return (
    <span className="shrink-0 rounded-full bg-beige px-2 py-0.5 text-[11px] font-bold text-copper">{t("sampleBadge")}</span>
  );
}
