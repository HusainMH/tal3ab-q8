import { getTranslations, setRequestLocale } from "next-intl/server";
import { coaches, pick } from "@/lib/demo";
import { formatKwd } from "@/lib/core/money";
import { Avatar, ScreenTitle, SampleNote, btn } from "@/components/ui";

/** Screen 12 — Coach discovery. PRD phase 2 (T1–T4): browsing only for now. */
export default async function CoachesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div>
      <ScreenTitle>{t("coaches.title")}</ScreenTitle>
      <SampleNote text={t("coaches.phase2")} />
      <ul className="space-y-4">
        {coaches.map((c) => {
          const name = pick(c.name, locale);
          return (
            <li key={c.id} className="flex gap-4 rounded-2xl bg-cream p-5">
              <Avatar text={name.replace(/^(Coach|الكوتش)\s*/, "").charAt(0)} />
              <div>
                <p className="font-black text-navy">{name}</p>
                <p className="mt-1 text-xs text-muted">
                  {pick(c.speciality, locale)} | {pick(c.area, locale)}
                </p>
                <p className="mt-2 text-sm font-bold text-copper">
                  {t("coaches.perSession", { price: formatKwd(c.price, locale) })}
                </p>
                <button disabled className={`${btn.dark} mt-3 disabled:opacity-60`}>
                  {t("coaches.view")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
