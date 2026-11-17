"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

/** PRD A3: Arabic and English, switchable anytime. */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <button
      type="button"
      onClick={() => router.replace(pathname, { locale: locale === "ar" ? "en" : "ar" })}
      className={`rounded-full border border-current px-3 py-1 text-sm font-bold ${className}`}
    >
      {t("switchLanguage")}
    </button>
  );
}
