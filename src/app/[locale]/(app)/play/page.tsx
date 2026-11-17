import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { matches, pick } from "@/lib/demo";
import { formatWhen } from "@/lib/format";
import { ScreenTitle, SampleNote, btn } from "@/components/ui";

/** Play tab — my upcoming games + create a match. (Not drawn on the boards; follows their style.) */
export default async function PlayPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const mine = matches.slice(0, 1);

  return (
    <div>
      <ScreenTitle
        action={
          <Link href="/create" className={btn.small}>
            + {t("play.create")}
          </Link>
        }
      >
        {t("play.title")}
      </ScreenTitle>
      <SampleNote text={t("common.sampleData")} />
      <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-navy">{t("play.upcoming")}</h2>
      <ul className="space-y-3">
        {mine.map((m) => (
          <li key={m.id}>
            <Link href={`/match/${m.id}`} className="block rounded-2xl bg-navy p-5 text-cream">
              <p className="font-black uppercase">{pick(m.title, locale)}</p>
              <p className="mt-1 text-sm text-cream/75">
                {formatWhen(m.startsAt, locale)} | {pick(m.venue, locale)}
              </p>
              <p className="mt-3 text-xs font-bold text-peach">{t("play.paid")}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 rounded-2xl bg-cream p-5">
        <p className="font-bold text-navy">{t("play.bookCourt")}</p>
        <div className="mt-3 flex gap-2">
          <Link href="/venue/v1" className={btn.dark}>
            {t("sports.football")}
          </Link>
          <Link href="/venue/v2" className={btn.dark}>
            {t("sports.padel")}
          </Link>
        </div>
      </div>
    </div>
  );
}
