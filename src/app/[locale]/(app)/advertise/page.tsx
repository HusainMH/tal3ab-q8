import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ScreenTitle, btn } from "@/components/ui";
import { adminWhatsAppLink } from "@/lib/contact";
import { currentUserId } from "@/lib/data/venues";
import { getMyAds } from "@/lib/data/ads";
import { AD_PRICE_KWD, adImageUrl, isLive, type AdRow } from "@/lib/ads";
import { formatDay } from "@/lib/format";
import { AdForm } from "./AdForm";
import { WithdrawButton } from "./WithdrawButton";

/** "Advertise with us": price, two ways to start, and the advertiser's own ads. */
export default async function AdvertisePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("ads");
  const userId = await currentUserId();
  const myAds = userId ? await getMyAds(userId) : [];
  const wa = adminWhatsAppLink(t("waText"));

  const state = (ad: AdRow) => {
    if (ad.status === "active") return isLive(ad) ? "live" : ad.ends_at && Date.parse(ad.ends_at) <= Date.now() ? "ended" : "scheduled";
    return ad.status;
  };
  const tone: Record<string, string> = {
    live: "bg-teal/10 text-teal",
    pending: "bg-peach/30 text-copper",
    scheduled: "bg-peach/30 text-copper",
    paused: "bg-line text-muted",
    ended: "bg-line text-muted",
    rejected: "bg-copper/10 text-copper",
  };

  return (
    <div>
      <ScreenTitle>{t("pageTitle")}</ScreenTitle>

      <section className="rounded-3xl bg-navy p-6 text-cream">
        <p className="text-sm font-bold text-peach">{t("heroKicker")}</p>
        <p className="mt-1 text-3xl font-black">{t("price", { price: AD_PRICE_KWD })}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-cream/85">
          <li>✔ {t("why1")}</li>
          <li>✔ {t("why2")}</li>
          <li>✔ {t("why3")}</li>
        </ul>
      </section>

      <h2 className="mb-3 mt-8 text-sm font-black uppercase tracking-wider text-navy">{t("howTitle")}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-cream p-5">
          <p className="font-black text-navy">{t("opt1Title")}</p>
          <p className="mt-1 text-sm text-muted">{t("opt1Body")}</p>
        </div>
        <div className="rounded-2xl bg-cream p-5">
          <p className="font-black text-navy">{t("opt2Title")}</p>
          <p className="mt-1 text-sm text-muted">{t("opt2Body")}</p>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btn.dark} mt-3`}>{t("whatsappUs")}</a>
          ) : (
            <p className="mt-3 text-xs text-muted">{t("whatsappSoon")}</p>
          )}
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-sm font-black uppercase tracking-wider text-navy">{t("formTitle")}</h2>
      {userId ? (
        <AdForm userId={userId} />
      ) : (
        <div className="rounded-2xl bg-cream p-6 text-center">
          <p className="font-bold text-navy">{t("loginFirst")}</p>
          <Link href="/login?next=/advertise" className={`${btn.primary} mt-4`}>{t("login")}</Link>
        </div>
      )}

      {myAds.length > 0 && (
        <>
          <h2 className="mb-3 mt-8 text-sm font-black uppercase tracking-wider text-navy">{t("myAds")}</h2>
          <ul className="space-y-3">
            {myAds.map((ad) => {
              const s = state(ad);
              const img = adImageUrl(ad.image_path);
              return (
                <li key={ad.id} className="flex gap-3 rounded-2xl bg-cream p-3">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt="" className="h-16 w-28 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="h-16 w-28 shrink-0 rounded-xl bg-navy" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="truncate font-black text-navy">{ad.title}</p>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[s]}`}>{t(`st_${s}`)}</span>
                    </div>
                    {ad.ends_at && s === "live" && (
                      <p className="mt-1 text-xs text-muted">{t("until", { date: formatDay(ad.ends_at, locale) })}</p>
                    )}
                    {ad.review_note && <p className="mt-1 text-xs text-copper">{ad.review_note}</p>}
                    {ad.status === "pending" && <WithdrawButton id={ad.id} />}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
