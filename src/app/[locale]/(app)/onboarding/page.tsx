import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ScreenTitle } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { getMyProfile } from "@/lib/data/profile";
import { OnboardingForm } from "./OnboardingForm";

/**
 * Screen 03 — "Let's get to know you": name, gender, sports, area, level.
 * New people land here after their first login; others come via "edit" on their profile.
 */
export default async function OnboardingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ edit?: string; next?: string }>;
}) {
  const { locale } = await params;
  const { edit, next: rawNext } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("onboarding");

  const profile = await getMyProfile(locale);
  if (!profile) redirect(`/${locale}/login?next=/onboarding`);
  const next = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/home";
  // Already set up and just logging in again → go straight on (the team goes to the admin panel).
  const staff = profile.role === "admin" || profile.role === "moderator";
  if (profile.fullName && !edit) redirect(`/${locale}${staff && !rawNext ? "/admin" : next}`);

  const supabase = await createClient();
  const { data } = await supabase
    .from("areas")
    .select("id, name_ar, name_en")
    .order(locale === "ar" ? "name_ar" : "name_en")
    .returns<{ id: number; name_ar: string; name_en: string }[]>();
  const areas = (data ?? []).map((a) => ({ id: a.id, name: locale === "ar" ? a.name_ar : a.name_en }));

  return (
    <div>
      <ScreenTitle>{edit ? t("editTitle") : t("title")}</ScreenTitle>
      <OnboardingForm
        areas={areas}
        next={edit ? "/me" : staff && !rawNext ? "/admin" : next}
        initial={{
          fullName: profile.fullName ?? "",
          areaId: profile.areaId,
          gender: profile.gender,
          sports: profile.sports.length ? profile.sports.map((s) => s.sport) : ["football"],
          level: profile.sports[0]?.level ?? "intermediate",
        }}
      />
    </div>
  );
}
