import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getVenue as getDemoVenue, pick } from "@/lib/demo";
import { formatClock, formatDay } from "@/lib/format";
import { formatKwd } from "@/lib/core/money";
import { ScreenTitle } from "@/components/ui";
import { currentUserId, getVenue, isUuid } from "@/lib/data/venues";
import { BOOKING_DAYS, kuwaitDay, kuwaitHour } from "@/lib/booking";
import { createClient } from "@/lib/supabase/server";
import { SlotPicker } from "./SlotPicker";
import { BookingPicker } from "./BookingPicker";

/** Screen 07 — Venue booking. Real venues (uuid) book through the database; v1/v2 are the old design demo. */
export default async function VenuePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  if (isUuid(id)) {
    const v = await getVenue(id);
    if (!v || v.status !== "verified" || !v.courts.length) notFound();

    const now = new Date();
    const days = Array.from({ length: BOOKING_DAYS }, (_, i) => {
      const key = kuwaitDay(now, i);
      return { key, label: i === 0 ? t("owner.today") : formatDay(kuwaitHour(key, 12).toISOString(), locale) };
    });
    const supabase = await createClient();
    const { data: busyData } = await supabase.rpc("venue_busy", {
        vid: v.id,
        from_ts: kuwaitHour(days[0].key, 0).toISOString(),
        to_ts: kuwaitHour(days[days.length - 1].key, 24).toISOString(),
      });
    const busy = busyData as { court_id: string; starts_at: string; ends_at: string }[] | null;
    const hourLabels: Record<number, string> = {};
    for (let h = v.open_hour; h < v.close_hour; h++) hourLabels[h] = formatClock(`${h}:00`, locale);
    const facilities = (["indoor", "air_conditioned", "parking", "showers"] as const).filter((f) => v[f]);
    const area = v.areas ? (locale === "ar" ? v.areas.name_ar : v.areas.name_en) : null;
    const about = locale === "ar" ? v.description_ar : v.description_en ?? v.description_ar;
    const loggedIn = Boolean(await currentUserId());

    return (
      <div>
        <ScreenTitle>{t("venue.title")}</ScreenTitle>
        <section className="rounded-3xl bg-beige p-6">
          <span className="mb-2 inline-block rounded-full bg-white px-3 py-1 text-[11px] font-bold text-teal">✓ {t("venue.verified")}</span>
          <h2 className="text-2xl font-black leading-tight text-navy">{locale === "ar" ? v.name_ar : v.name_en}</h2>
          {(area || v.address) && <p className="mt-2 text-sm text-navy/70">{[area, v.address].filter(Boolean).join(" — ")}</p>}
        </section>
        {facilities.length > 0 && <p className="mt-4 text-muted">{facilities.map((f) => t(`owner.f_${f}`)).join(" | ")}</p>}
        {about && <p className="mt-3 leading-7 text-navy">{about}</p>}
        <div className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
          {v.map_url && <a href={v.map_url} target="_blank" rel="noopener noreferrer" className="text-teal">{t("directory.map")}</a>}
          {v.whatsapp && <a href={`https://wa.me/${v.whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-teal">{t("directory.whatsapp")}</a>}
        </div>

        <h3 className="mb-3 mt-6 text-sm font-black uppercase tracking-wider text-navy">{t("venue.slots")}</h3>
        <BookingPicker
          courts={v.courts.map((c) => ({
            id: c.id,
            name: c.name,
            sportLabel: t(`tags.${c.sport}`),
            price: formatKwd(Number(c.price_per_hour_kwd), locale),
          }))}
          days={days}
          openHour={v.open_hour}
          closeHour={v.close_hour}
          busy={busy ?? []}
          loggedIn={loggedIn}
          hourLabels={hourLabels}
          venuePath={`/venue/${v.id}`}
        />
      </div>
    );
  }

  // ── Old design demo (v1, v2) ──
  const v = getDemoVenue(id);
  if (!v) notFound();
  return (
    <div>
      <ScreenTitle>{t("venue.title")}</ScreenTitle>
      <section className="rounded-3xl bg-beige p-6">
        <span className="mb-2 inline-block rounded-full bg-white px-3 py-1 text-[11px] font-bold text-teal">
          ✓ {t("venue.verified")}
        </span>
        <h2 className="text-2xl font-black uppercase leading-tight text-navy">{pick(v.name, locale)}</h2>
      </section>
      <p className="mt-4 text-muted">
        {[t(`sports.${v.sport}`), ...v.facilities.map((f) => t(`venue.f_${f}`))].join(" | ")}
      </p>

      <h3 className="mb-3 mt-6 text-sm font-black uppercase tracking-wider text-navy">{t("venue.slots")}</h3>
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
