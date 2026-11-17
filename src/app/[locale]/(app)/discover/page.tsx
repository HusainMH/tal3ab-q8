import { getTranslations, setRequestLocale } from "next-intl/server";
import { matches, groups, pick } from "@/lib/demo";
import { formatFormat, formatRange, formatWhen } from "@/lib/format";
import { formatKwd } from "@/lib/core/money";
import { ScreenTitle, SampleNote } from "@/components/ui";
import { DiscoverList, type DiscoverItem } from "./DiscoverList";

/** Screen 04 — Discover: browse matches and community activities (PRD D2, D3, W2). */
export default async function DiscoverPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sport?: string }>;
}) {
  const { locale } = await params;
  const { sport } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  const items: DiscoverItem[] = [
    ...matches.map((m) => {
      const left = m.totalSpots - m.taken;
      const level = m.levelRange
        ? `${t("common.level")} ${formatRange(m.levelRange)}`
        : formatFormat(m.format);
      return {
        id: m.id,
        href: `/match/${m.id}`,
        sport: m.sport,
        heading: `${t(`sports.${m.sport}`)} · ${level}`,
        place: pick(m.venue, locale),
        when: formatWhen(m.startsAt, locale),
        meta: `${t("discover.spots", { count: left })} | ${formatKwd(m.pricePerPlayer, locale)}`,
        startsAt: m.startsAt,
        womenOnly: m.womenOnly,
        search: [pick(m.title, locale), pick(m.venue, locale), pick(m.area, locale), t(`sports.${m.sport}`)].join(" "),
      };
    }),
    ...groups.map((g) => ({
      id: g.id,
      href: `/group/${g.id}`,
      sport: g.sport,
      heading: pick(g.name, locale),
      place: `${pick(g.place, locale)} | ${g.distanceKm} ${t("common.km")}`,
      when: formatWhen(g.nextAt, locale),
      meta: `${t("discover.going", { count: g.going })} | ${t("discover.free")}`,
      startsAt: g.nextAt,
      womenOnly: g.womenOnly,
      search: [pick(g.name, locale), pick(g.place, locale), t(`sports.${g.sport}`)].join(" "),
    })),
  ].sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  return (
    <div>
      <ScreenTitle>{t("discover.title")}</ScreenTitle>
      <SampleNote text={t("common.sampleData")} />
      <DiscoverList items={items} initialSport={sport} />
    </div>
  );
}
