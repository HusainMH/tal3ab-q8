import { getTranslations, setRequestLocale } from "next-intl/server";
import { DesignHeader } from "@/components/DesignHeader";
import { Link } from "@/i18n/navigation";
import { btn } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";
import { currentUserId, getMyVenues, getOwnerBookings } from "@/lib/data/venues";
import { formatDay, formatTime, ltr } from "@/lib/format";
import { formatKwd } from "@/lib/core/money";
import { kuwaitDay } from "@/lib/booking";
import { getAreaOptions } from "../admin/directory/shared";
import { VenueForm } from "./VenueForm";
import { OwnerBookings, type OwnerBookingView } from "./OwnerBookings";

/** Court owners: register a venue, then confirm or decline booking requests. */
export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const o = (k: string, v?: Record<string, string | number>) => t(`owner.${k}`, v);

  const userId = await currentUserId();
  const shell = (body: React.ReactNode) => (
    <div className="mx-auto min-h-dvh max-w-3xl bg-white shadow-sm">
      <DesignHeader subtitle={t("portal.partner")} />
      <main className="px-5 py-6">
        <h1 className="mb-4 text-2xl font-black text-navy">{t("portal.title")}</h1>
        {body}
        <SiteFooter />
      </main>
    </div>
  );

  if (!userId) {
    return shell(
      <div className="rounded-2xl bg-cream p-6 text-center">
        <p className="font-bold text-navy">{o("loginFirst")}</p>
        <Link href="/login?next=/portal" className={`${btn.primary} mt-4`}>{o("login")}</Link>
      </div>
    );
  }

  const venues = await getMyVenues(userId);
  if (!venues.length) {
    return shell(
      <>
        <div className="mb-6 rounded-2xl bg-beige p-5">
          <h2 className="text-lg font-black text-navy">{o("joinTitle")}</h2>
          <ul className="mt-2 space-y-1 text-sm text-navy">
            <li>✔ {o("why1")}</li>
            <li>✔ {o("why2")}</li>
            <li>✔ {o("why3")}</li>
          </ul>
        </div>
        <VenueForm areas={await getAreaOptions(locale)} />
      </>
    );
  }

  const bookings = await getOwnerBookings(venues.filter((v) => v.status === "verified").map((v) => v.id));
  const now = Date.now();
  const today = kuwaitDay(new Date());
  const items: OwnerBookingView[] = bookings.map((b) => {
    const day = kuwaitDay(new Date(b.starts_at));
    return {
      id: b.id,
      when: formatTime(b.starts_at, locale),
      dayKey: day,
      dayLabel: day === today ? o("today") : formatDay(b.starts_at, locale),
      court: b.courts?.name ?? "",
      player: b.profiles?.full_name ?? o("player"),
      phone: b.player_phone,
      note: b.player_note,
      price: formatKwd(Number(b.total_kwd), locale),
      status: b.status,
      upcoming: new Date(b.starts_at).getTime() > now,
    };
  });
  const todayCount = items.filter((i) => i.dayKey === today && i.status === "confirmed").length;

  return shell(
    <div className="space-y-6">
      {venues.map((v) => (
        <section key={v.id} className="rounded-2xl border border-line p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-navy">{locale === "ar" ? v.name_ar : v.name_en}</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-black ${
                v.status === "verified" ? "bg-teal/10 text-teal" : v.status === "pending" ? "bg-peach/30 text-copper" : "bg-line text-muted"
              }`}
            >
              {o(`vs_${v.status}`)}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            {v.courts.length} {o("courtsWord")} · {o("hoursShort", { from: ltr(`${v.open_hour}:00`), to: ltr(`${v.close_hour}:00`) })}
          </p>
          {v.status === "pending" && <p className="mt-3 text-sm text-navy">{o("pendingBody")}</p>}
          {v.status === "suspended" && (
            <p className="mt-3 text-sm text-copper">
              {o("suspendedBody")}
              {v.review_note && ` (${v.review_note})`}
            </p>
          )}
          {v.status === "verified" && (
            <Link href={`/venue/${v.id}`} className="mt-3 inline-block text-sm font-bold text-teal">{o("viewPublic")}</Link>
          )}
        </section>
      ))}

      {venues.some((v) => v.status === "verified") && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-cream p-5">
              <p className="text-3xl font-black text-navy">{items.filter((i) => i.status === "held" && i.upcoming).length}</p>
              <p className="mt-1 text-sm text-muted">{o("waitingLabel")}</p>
            </div>
            <div className="rounded-2xl bg-cream p-5">
              <p className="text-3xl font-black text-navy">{todayCount}</p>
              <p className="mt-1 text-sm text-muted">{o("todayConfirmed")}</p>
            </div>
          </div>
          <h2 className="text-sm font-black uppercase tracking-wider text-navy">{o("requests")}</h2>
          <OwnerBookings items={items} />
        </>
      )}
    </div>
  );
}
