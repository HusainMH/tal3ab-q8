import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAreaNames } from "@/lib/data/areas";
import { ScreenTitle } from "@/components/ui";
import { OnboardingForm } from "./OnboardingForm";

/** Screen 03 — Onboarding: sports, area and level (PRD A2, PD1). Areas come from Supabase. */
export default async function OnboardingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("onboarding");
  const { names, live } = await getAreaNames(locale);
  return (
    <div data-areas-source={live ? "supabase" : "sample"}>
      <ScreenTitle>{t("title")}</ScreenTitle>
      <OnboardingForm areas={names} />
    </div>
  );
}
