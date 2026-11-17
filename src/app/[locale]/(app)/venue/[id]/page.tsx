import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getVenue, pick } from "@/lib/demo";
import { formatClock } from "@/lib/format";
import { formatKwd } from "@/lib/core/money";
import { ScreenTitle } from "@/components/ui";
import { SlotPicker } from "./SlotPicker";

/** Screen 07 — Venue booking: verified venue and bookable slots (PRD V1, V2). */
export default async function VenuePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const v = getVenue(id);
  if (!v) notFound();
  const t = await getTranslations();

  return (
    <div>
      <ScreenTitle>{t("venue.title")}</ScreenTitle>
      <section className="rounded-3xl bg-sand-light p-6">
        <span className="mb-2 inline-block rounded-full bg-white px-3 py-1 text-[11px] font-bold text-palm">
          ✓ {t("venue.verified")}
        </span>
        <h2 className="text-2xl font-black uppercase leading-tight text-gulf">{pick(v.name, locale)}</h2>
      </section>
      <p className="mt-4 text-gulf/60">
        {[t(`sports.${v.sport}`), ...v.facilities.map((f) => t(`venue.f_${f}`))].join(" | ")}
      </p>

      <h3 className="mb-3 mt-6 text-sm font-black uppercase tracking-wider text-gulf">{t("venue.slots")}</h3>
      <SlotPicker
        venueId={v.id}
        slots={v.slots.map((s) => ({
          time: s.time,
          label: formatClock(s.time, locale),
          price: formatKwd(s.price, locale),
          booked: s.booked,
        }))}
      />
    </div>
  );
}
