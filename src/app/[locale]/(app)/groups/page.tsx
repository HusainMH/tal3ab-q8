import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingSoon } from "@/components/ComingSoon";

export default async function GroupsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("groups");
  return <ComingSoon title={t("title")} week="9–10" prd={["G1", "G2", "G3", "G4", "G6"]} />;
}
