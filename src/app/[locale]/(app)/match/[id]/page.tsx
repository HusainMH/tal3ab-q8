import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getMatch, pick } from "@/lib/demo";
import { formatFormat, formatRange, formatWhen } from "@/lib/format";
import { formatKwd } from "@/lib/core/money";
import { Badge, InfoRow, ScreenTitle, StickyAction, btn } from "@/components/ui";

/**
 * Screen 05 — Match details: eligibility, spots and transparent cost.
 * Also the page that WhatsApp / Instagram share links open (PRD C3).
 */
export default async function MatchPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const m = getMatch(id);
  if (!m) notFound();
  const t = await getTranslations();

  const left = m.totalSpots - m.taken;
  const level = m.levelRange
    ? `${t("common.level")} ${formatRange(m.levelRange)}`
    : m.levelText
      ? t(`levels.${m.levelText}`)
      : "";

  return (
    <div>
      <ScreenTitle>{t("match.title")}</ScreenTitle>

      <section className="rounded-3xl bg-gulf p-6 text-pearl">
        <h2 className="text-xl font-black uppercase">{pick(m.title, locale)}</h2>
        <p className="mt-1 text-pearl/80">
          {formatFormat(m.format)} | {level}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge>{left > 0 ? t("match.spotsLeft", { count: left }) : t("match.full")}</Badge>
          {m.womenOnly && <Badge tone="sand">{t("common.womenOnly")}</Badge>}
        </div>
      </section>

      <div className="mt-2">
        <InfoRow label={t("match.when")}>{formatWhen(m.startsAt, locale)}</InfoRow>
        <InfoRow label={t("match.where")}>
          <Link href={`/venue/${m.venueId}`} className="underline decoration-turquoise underline-offset-4">
            {pick(m.venue, locale)}
          </Link>
        </InfoRow>
        <InfoRow label={t("match.cost")}>
          {formatKwd(m.pricePerPlayer, locale)} {t("common.perPlayer")}
        </InfoRow>
        <InfoRow label={t("match.organiser")}>
          <bdi>{m.organiser.name}</bdi> | {t("match.reliable", { percent: m.organiser.reliability })}
        </InfoRow>
      </div>
      <p className="mt-4 text-xs text-gulf/60">{t("match.policy")}</p>

      <StickyAction>
        <Link href={`/pay/${m.id}`} className={`${btn.primary} w-full`}>
          {left > 0 ? t("match.join") : t("match.joinWaitlist")}
        </Link>
      </StickyAction>
    </div>
  );
}
