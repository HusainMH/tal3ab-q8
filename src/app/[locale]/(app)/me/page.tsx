import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/ComingSoon";

export default async function MePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("me");
  return <ComingSoon title={t("title")} week="1–2" prd={["A2", "A4", "A5", "A6", "PD1"]} />;
}
