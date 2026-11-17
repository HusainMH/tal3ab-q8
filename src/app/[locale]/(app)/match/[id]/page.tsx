import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/ComingSoon";

/** Also the page share links open (PRD C3): /ar/match/<id> */
export default async function MatchPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("match");
  return <ComingSoon title={t("title")} week="3–8" prd={["F3", "F4", "PY2", "C1", "C3", "R1"]} />;
}
