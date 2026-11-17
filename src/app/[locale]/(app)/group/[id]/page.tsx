import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/ComingSoon";

export default async function GroupPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("group");
  return <ComingSoon title={t("title")} week="9–10" prd={["G1", "G3", "G4"]} />;
}
