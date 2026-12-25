import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ScreenTitle, btn } from "@/components/ui";
import { currentUserId, getMyBookings } from "@/lib/data/venues";
import { formatDay, formatTime } from "@/lib/format";
import { formatKwd } from "@/lib/core/money";
import { CancelButton } from "./CancelButton";

const tone = {
  held: "bg-peach/30 text-copper",
  confirmed: "bg-teal/10 text-teal",
  cancelled: "bg-line text-muted",
} as const;

/** A player's court bookings. */
export default async function MyBookingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  if (!(await currentUserId())) {
    return (
      <div>
        <ScreenTitle>{t("booking.myBookings")}</ScreenTitle>
        <div className="rounded-2xl bg-cream p-6 text-center">
          <p className="font-bold text-navy">{t("owner.loginFirst")}</p>
          <Link href="/login?next=/bookings" className={`${btn.primary} mt-4`}>{t("owner.login")}</Link>
        </div>
      </div>
    );
  }

  const list = await getMyBookings();
  const now = Date.now();
  return (
    <div>
      <ScreenTitle action={<Link href="/courts" className={btn.small}>+ {t("booking.new")}</Link>}>{t("booking.myBookings")}</ScreenTitle>
      {list.length === 0 ? (
        <p className="rounded-2xl bg-cream p-6 text-center text-muted">{t("booking.none")}</p>
      ) : (
        <ul className="space-y-3">
          {list.map((b) => {
            const upcoming = new Date(b.starts_at).getTime() > now;
            return (
              <li key={b.id} className={`rounded-2xl bg-cream p-4 ${upcoming ? "" : "opacity-60"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/venue/${b.venue_id}`} className="font-black text-navy">
                    {locale === "ar" ? b.venue_name_ar : b.venue_name_en}
                  </Link>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[b.status]}`}>{t(`booking.st_${b.status}`)}</span>
                </div>
                <p className="mt-1 text-sm text-navy">
                  {formatDay(b.starts_at, locale)} · {formatTime(b.starts_at, locale)} · {b.court_name}
                </p>
                <p className="mt-1 text-sm font-bold text-copper">{formatKwd(Number(b.total_kwd), locale)}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-sm font-bold">
                  {b.venue_phone && <a href={`tel:${b.venue_phone.replace(/\s/g, "")}`} className="text-teal">{t("directory.call")}</a>}
                  {b.venue_whatsapp && <a href={`https://wa.me/${b.venue_whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-teal">{t("directory.whatsapp")}</a>}
                  {b.venue_map_url && <a href={b.venue_map_url} target="_blank" rel="noopener noreferrer" className="text-teal">{t("directory.map")}</a>}
                  {upcoming && (b.status === "held" || b.status === "confirmed") && <CancelButton id={b.id} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
