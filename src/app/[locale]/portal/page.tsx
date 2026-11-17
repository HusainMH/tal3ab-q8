import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Wordmark } from "@/components/brand/StarLogo";
import { SaduBorder } from "@/components/brand/SaduBorder";
import { LanguageSwitch } from "@/components/LanguageSwitch";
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
      <header className="overflow-hidden rounded-b-3xl bg-gulf text-pearl">
        <SaduBorder />
        <div className="flex items-start justify-between px-5 pb-6 pt-4">
          <Link href="/home" className="space-y-1">
            <Wordmark dark size={22} />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pearl/70">{t("portal.partner")}</p>
          </Link>
          <LanguageSwitch />
        </div>
      </header>

      <main className="px-5 py-6">
        <h1 className="text-2xl font-black text-gulf">{t("portal.title")}</h1>
        <p className="mb-4 mt-1 text-gulf/60">{pick(venue.name, locale)}</p>
        <SampleNote text={t("common.sampleData")} />

        <p className="mb-3 text-gulf/60">{t("portal.today")}</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-pearl p-5">
            <p className="text-3xl font-black text-gulf">{String(venueToday.bookings).padStart(2, "0")}</p>
            <p className="mt-1 text-sm text-gulf/60">{t("portal.bookings")}</p>
          </div>
          <div className="rounded-2xl bg-pearl p-5">
            <p className="text-3xl font-black text-gulf">{venueToday.occupancy}%</p>
            <p className="mt-1 text-sm text-gulf/60">{t("portal.occupancy")}</p>
          </div>
        </div>

        <h2 className="mb-3 mt-8 text-sm font-black uppercase tracking-wider text-gulf">{t("portal.calendar")}</h2>
        <ul className="space-y-3">
          {venueToday.calendar.map((s) => (
            <li key={s.time} className="flex items-center justify-between rounded-2xl bg-pearl px-5 py-3">
              <span className="font-black text-gulf" dir="ltr">
                {s.time}
              </span>
              <span
                className={`w-40 rounded-full px-4 py-2 text-sm font-bold ${
                  s.booked ? "bg-gulf text-pearl" : "bg-turquoise text-white"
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
