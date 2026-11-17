import { getTranslations, setRequestLocale } from "next-intl/server";
import { areas, pick } from "@/lib/demo";
import { ScreenTitle } from "@/components/ui";
import { OnboardingForm } from "./OnboardingForm";

/** Screen 03 — Onboarding: sports, area and level (PRD A2, PD1). */
export default async function OnboardingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("onboarding");
  return (
    <div>
      <ScreenTitle>{t("title")}</ScreenTitle>
      <OnboardingForm areas={areas.map((a) => pick(a, locale))} />
    </div>
  );
}
