import { getTranslations, setRequestLocale } from "next-intl/server";
import { ScreenTitle, SampleNote } from "@/components/ui";
import { getListings } from "@/lib/data/directory";
import { isCategory } from "@/lib/directory";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DirectoryList } from "./DirectoryList";
import { AdSlot } from "@/components/ads/AdSlot";

/** The sports directory: clubs, academies, CrossFit, martial arts, gyms and coaches. Open to guests. */
export default async function DirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  const { category } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("directory");

  const [items, areas] = await Promise.all([getListings(locale), getAreas(locale)]);

  return (
    <div>
      <ScreenTitle>{t("title")}</ScreenTitle>
      <p className="-mt-2 mb-4 text-sm text-muted">{t("subtitle")}</p>
      <div className="mb-5">
        <AdSlot place="directory" />
      </div>
      {items === null ? (
        <p className="rounded-2xl bg-cream p-6 text-center text-navy/70">{t("unavailable")}</p>
      ) : (
        <>
          {items.some((i) => i.isSample) && <SampleNote text={t("sampleNote")} />}
          <DirectoryList items={items} areas={areas} initialCategory={isCategory(category) ? category : undefined} />
        </>
      )}
    </div>
  );
}

async function getAreas(locale: string) {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("areas")
    .select("id, name_ar, name_en")
    .order("id")
    .returns<{ id: number; name_ar: string; name_en: string }[]>();
  return (data ?? []).map((a) => ({ id: a.id, name: locale === "ar" ? a.name_ar : a.name_en }));
}
