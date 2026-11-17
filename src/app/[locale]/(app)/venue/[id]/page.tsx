import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/ComingSoon";

export default async function VenuePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("venue");
  return <ComingSoon title={t("title")} week="3–4" prd={["V1", "V2", "V3", "S1"]} />;
}
