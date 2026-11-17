import { getTranslations, setRequestLocale } from "next-intl/server";
import { DesignHeader } from "@/components/DesignHeader";
import { SampleNote } from "@/components/ui";
import { venueToday, venues, pick } from "@/lib/demo";

/** Screen 11 — Venue dashboard: partner calendar and occupancy (PRD P1, P2). */
export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const venue = venues[0];

  return (
    <div className="mx-auto min-h-dvh max-w-3xl bg-white shadow-sm">
      <DesignHeader subtitle={t("portal.partner")} />

      <main className="px-5 py-6">
        <h1 className="text-2xl font-black text-navy">{t("portal.title")}</h1>
        <p className="mb-4 mt-1 text-muted">{pick(venue.name, locale)}</p>
        <SampleNote text={t("common.sampleData")} />

        <p className="mb-3 text-muted">{t("portal.today")}</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-cream p-5">
            <p className="text-3xl font-black text-navy">{String(venueToday.bookings).padStart(2, "0")}</p>
            <p className="mt-1 text-sm text-muted">{t("portal.bookings")}</p>
          </div>
          <div className="rounded-2xl bg-cream p-5">
            <p className="text-3xl font-black text-navy">{venueToday.occupancy}%</p>
            <p className="mt-1 text-sm text-muted">{t("portal.occupancy")}</p>
          </div>
        </div>

        <h2 className="mb-3 mt-8 text-sm font-black uppercase tracking-wider text-navy">{t("portal.calendar")}</h2>
        <ul className="space-y-3">
          {venueToday.calendar.map((s) => (
            <li key={s.time} className="flex items-center justify-between rounded-2xl bg-cream px-5 py-3">
              <span className="font-black text-navy" dir="ltr">
                {s.time}
              </span>
              <span
                className={`w-40 rounded-full px-4 py-2 text-sm font-bold ${
                  s.booked ? "bg-navy text-cream" : "bg-teal text-white"
                }`}
              >
                {s.booked ? t("venue.booked") : t("portal.available")}
              </span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
