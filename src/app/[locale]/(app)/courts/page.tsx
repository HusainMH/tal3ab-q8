import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ScreenTitle, btn } from "@/components/ui";
import { getBookableVenues } from "@/lib/data/venues";
import { formatKwd } from "@/lib/core/money";

/** Courts you can book through TAL3AB (approved venues only). Open to guests. */
export default async function CourtsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const venues = (await getBookableVenues()).filter((v) => v.courts.length);

  return (
    <div>
      <ScreenTitle>{t("courts.title")}</ScreenTitle>
      <p className="-mt-2 mb-5 text-sm text-muted">{t("courts.subtitle")}</p>

      {venues.length === 0 ? (
        <div className="rounded-2xl bg-cream p-6 text-center">
          <p className="font-bold text-navy">{t("courts.empty")}</p>
          <p className="mt-1 text-sm text-muted">{t("courts.emptySub")}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {venues.map((v) => {
            const from = Math.min(...v.courts.map((c) => Number(c.price_per_hour_kwd)));
            const sports = [...new Set(v.courts.map((c) => t(`tags.${c.sport}`)))];
            const area = v.areas ? (locale === "ar" ? v.areas.name_ar : v.areas.name_en) : null;
            return (
              <li key={v.id}>
                <Link href={`/venue/${v.id}`} className="block rounded-2xl bg-cream p-5 transition hover:bg-beige">
                  <span className="block font-black text-navy">{locale === "ar" ? v.name_ar : v.name_en}</span>
                  <span className="mt-1 block text-sm text-muted">{[area, sports.join(" · ")].filter(Boolean).join(" | ")}</span>
                  <span className="mt-2 block text-sm font-bold text-copper">{t("courts.from", { price: formatKwd(from, locale) })}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-8 rounded-2xl border-2 border-dashed border-teal/40 p-5 text-center">
        <p className="font-black text-navy">{t("courts.ownerTitle")}</p>
        <p className="mt-1 text-sm text-muted">{t("courts.ownerSub")}</p>
        <Link href="/portal" className={`${btn.dark} mt-3`}>{t("courts.ownerCta")}</Link>
      </div>
    </div>
  );
}
