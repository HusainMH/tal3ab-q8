import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { groups, pick } from "@/lib/demo";
import { formatWhen } from "@/lib/format";
import { ScreenTitle, SampleNote, btn } from "@/components/ui";

/** Screen 09 — Community groups: running and cycling RSVPs (PRD G1, G3, G6). */
export default async function GroupsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div>
      <ScreenTitle>{t("groups.title")}</ScreenTitle>
      <SampleNote text={t("common.sampleData")} />
      <ul className="space-y-4">
        {groups.map((g) => (
          <li key={g.id} className="rounded-2xl bg-pearl p-5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-black uppercase text-gulf">{pick(g.name, locale)}</h2>
              {g.womenOnly && (
                <span className="shrink-0 rounded-full bg-sand-light px-2.5 py-0.5 text-[11px] font-bold text-sadu">
                  {t("common.womenOnly")}
                </span>
              )}
            </div>
            <p className="mt-2 text-gulf/60">
              {pick(g.place, locale)} | {g.distanceKm} {t("common.km")}
            </p>
            <p className="mt-2 text-sm text-sadu">
              {formatWhen(g.nextAt, locale)} | {t("discover.going", { count: g.going })}
            </p>
            <Link href={`/group/${g.id}`} className={`${btn.small} mt-4`}>
              {t("groups.view")}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-2xl border-2 border-dashed border-sand p-5 text-center">
        <p className="font-bold text-gulf">{t("groups.noneNear")}</p>
        <p className="mt-1 text-sm text-gulf/60">{t("groups.registerInterest")}</p>
      </div>
    </div>
  );
}
