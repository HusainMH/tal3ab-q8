import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { me, pick } from "@/lib/demo";
import { reliability } from "@/lib/core/reliability";
import { Avatar, Badge, SampleNote, ScreenTitle, StatRow } from "@/components/ui";

/** Screen 10 — Player profile: reliability and sporting preferences (PRD A2, A4, R2). */
export default async function MePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const r = reliability(me.attended, me.noShows);

  return (
    <div>
      <ScreenTitle>{t("me.title")}</ScreenTitle>
      <SampleNote text={t("common.sampleData")} />
      <div className="flex items-center gap-4">
        <Avatar text={me.initials} size="lg" />
        <div>
          <p className="text-xl font-black text-navy">
            <bdi>{me.name}</bdi>
          </p>
          <p className="text-sm text-muted">
            {pick(me.area, locale)} | {t(`sports.${me.mainSport}`)}
          </p>
        </div>
      </div>
      <div className="mt-5">
        <Badge tone="navy">
          {r.percent === null ? t("me.newPlayer") : t("me.reliableBadge", { percent: r.percent })}
        </Badge>
      </div>

      <div className="mt-4">
        <StatRow label={t("me.matchesPlayed")} value={me.matchesPlayed} />
        <StatRow label={t("me.attendance")} value={r.percent === null ? "—" : `${r.percent}%`} />
        <StatRow label={t("me.footballLevel")} value={t(`levels.${me.footballLevel}`)} />
        <StatRow label={t("me.padelLevel")} value={`${me.padelLevel} / 7`} />
        <StatRow label={t("me.area")} value={pick(me.area, locale)} />
      </div>

      <div className="mt-6 flex flex-wrap gap-4">
        <Link href="/onboarding" className="text-sm font-bold text-teal">
          {t("me.edit")}
        </Link>
        <Link href="/bookings" className="text-sm font-bold text-teal">
          {t("booking.myBookings")}
        </Link>
        <Link href="/portal" className="text-sm font-bold text-muted">
          {t("me.venueOwner")}
        </Link>
      </div>
    </div>
  );
}
