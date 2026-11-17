import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getMatch, getVenue, pick } from "@/lib/demo";
import { formatClock, formatFormat, formatWhen } from "@/lib/format";
import { formatKwd } from "@/lib/core/money";
import { ScreenTitle } from "@/components/ui";
import { PaymentForm } from "./PaymentForm";

/**
 * Screen 08 — Split payment: pay only your share, in KWD (PRD PY1, PY2, PY4).
 * /pay/<matchId>                         → your share of a match
 * /pay/booking?venue=v1&slot=20:00       → a whole court booking
 */
export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ venue?: string; slot?: string }>;
}) {
  const { locale, id } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  let title: string;
  let when: string;
  let share: number;

  if (id === "booking") {
    const v = sp.venue ? getVenue(sp.venue) : undefined;
    const slot = v?.slots.find((s) => s.time === sp.slot && !s.booked);
    if (!v || !slot) notFound();
    title = pick(v.name, locale);
    when = `${t("pay.today")} | ${formatClock(slot.time, locale)}`;
    share = slot.price;
  } else {
    const m = getMatch(id);
    if (!m) notFound();
    title = `${t(`sports.${m.sport}`)} ${formatFormat(m.format)}`;
    when = formatWhen(m.startsAt, locale);
    share = m.pricePerPlayer;
  }

  // PRD PY1 + Central Bank rule: no extra fee for KNET / card / Apple Pay.
  const fee = 0;

  return (
    <div>
      <ScreenTitle>{t("pay.title")}</ScreenTitle>
      <h2 className="mb-3 text-lg font-black text-gulf">{t("pay.yourMatch")}</h2>
      <div className="rounded-2xl bg-pearl p-5">
        <p className="font-black text-gulf">{title}</p>
        <p className="mt-2 text-gulf/60">{when}</p>
      </div>

      <dl className="mt-4">
        {[
          [t("pay.share"), share],
          [t("pay.fee"), fee],
          [t("pay.total"), share + fee],
        ].map(([label, amount]) => (
          <div key={label as string} className="flex items-center justify-between border-b border-gulf/10 py-4">
            <dt className="text-gulf/60">{label}</dt>
            <dd className="font-black text-gulf">
              {formatKwd(amount as number, locale)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-gulf/60">{t("match.policy")}</p>

      <PaymentForm total={formatKwd(share + fee, locale)} />
    </div>
  );
}
