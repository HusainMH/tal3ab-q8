import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getGroup, pick } from "@/lib/demo";
import { formatWhen } from "@/lib/format";
import { Badge, InfoRow, ScreenTitle } from "@/components/ui";
import { RsvpButton } from "./RsvpButton";

/** Group page: details + one-tap RSVP (PRD G1, G3). */
export default async function GroupPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const g = getGroup(id);
  if (!g) notFound();
  const t = await getTranslations();

  return (
    <div>
      <ScreenTitle>{t("group.title")}</ScreenTitle>
      <section className="rounded-3xl bg-navy-2 p-6 text-cream">
        <h2 className="text-xl font-black uppercase">{pick(g.name, locale)}</h2>
        <p className="mt-1 text-cream/80">{t(`sports.${g.sport}`)}</p>
        <div className="mt-4 flex gap-2">
          <Badge>{t("discover.going", { count: g.going })}</Badge>
          {g.womenOnly && <Badge tone="beige">{t("common.womenOnly")}</Badge>}
        </div>
      </section>
      <p className="mt-5 text-navy/80">{pick(g.about, locale)}</p>
      <div className="mt-2">
        <InfoRow label={t("group.next")}>{formatWhen(g.nextAt, locale)}</InfoRow>
        <InfoRow label={t("group.meetingPoint")}>{pick(g.place, locale)}</InfoRow>
        <InfoRow label={t("group.distance")}>
          {g.distanceKm} {t("common.km")}
        </InfoRow>
        <InfoRow label={t("group.cost")}>{t("discover.free")}</InfoRow>
      </div>
      {g.sport === "cycling" && <p className="mt-4 text-xs text-copper">{t("group.safety")}</p>}
      <RsvpButton />
    </div>
  );
}
