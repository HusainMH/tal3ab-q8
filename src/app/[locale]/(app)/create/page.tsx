import { getTranslations, setRequestLocale } from "next-intl/server";
import { venues, pick } from "@/lib/demo";
import { ScreenTitle } from "@/components/ui";
import { CreateMatchForm } from "./CreateMatchForm";

/** Screen 06 — Create match: organiser publishes open spots (PRD F1, F2, PD2, W1). */
export default async function CreatePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("create");
  return (
    <div>
      <ScreenTitle>{t("title")}</ScreenTitle>
      <CreateMatchForm venues={venues.map((v) => ({ id: v.id, sport: v.sport, name: pick(v.name, locale) }))} />
    </div>
  );
}
