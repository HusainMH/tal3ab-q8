import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getStaffRole } from "@/lib/data/staff";
import { getAllAds } from "@/lib/data/ads";
import { AD_PRICE_KWD, adHref, adImageUrl, isLive, type AdRow } from "@/lib/ads";
import { formatDay } from "@/lib/format";
import { AdminFrame } from "../directory/shared";
import { AdControls } from "./AdControls";

/** Team page: new ad requests, live ads (with end dates), and old ones. */
export default async function AdminAdsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!(await getStaffRole())) notFound();
  const t = await getTranslations();
  const a = (k: string, v?: Record<string, string | number>) => t(`adminAds.${k}`, v);

  const ads = await getAllAds();
  const now = Date.now();
  const groups: { key: string; list: AdRow[] }[] = [
    { key: "pending", list: ads.filter((x) => x.status === "pending") },
    { key: "live", list: ads.filter((x) => isLive(x, now)) },
    { key: "other", list: ads.filter((x) => x.status !== "pending" && !isLive(x, now)) },
  ];
  const liveCount = groups[1].list.length;

  return (
    <AdminFrame title={a("title")} back={{ href: "/admin", label: t("adminDir.backAdmin") }}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm">
        <p className="text-sm text-navy">
          {a("summary", { live: liveCount, income: liveCount * AD_PRICE_KWD })}
        </p>
        <Link href="/advertise" className="text-sm font-bold text-teal">{a("addForClient")}</Link>
      </div>

      {ads.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-muted">{a("none")}</p>}

      {groups.map(({ key, list }) =>
        list.length ? (
          <section key={key} className="mb-8">
            <h2 className="mb-3 font-black text-navy">{a(`g_${key}`)} ({list.length})</h2>
            <ul className="space-y-3">
              {list.map((ad) => {
                const img = adImageUrl(ad.image_path);
                const href = adHref(ad);
                const live = isLive(ad, now);
                return (
                  <li key={ad.id} className="rounded-2xl bg-white p-4 shadow-sm">
                    <div className="flex gap-4">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt="" className="h-20 w-36 shrink-0 rounded-xl object-cover" />
                      ) : (
                        <span className="flex h-20 w-36 shrink-0 items-center justify-center rounded-xl bg-navy text-xs text-cream/70">{a("noImage")}</span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-black text-navy">{ad.title}</p>
                        {ad.body && <p className="text-sm text-muted">{ad.body}</p>}
                        <p className="mt-1 text-xs text-navy">
                          📞{" "}
                          <a href={`tel:${ad.contact_phone.replace(/\s/g, "")}`} dir="ltr" className="font-bold text-teal">{ad.contact_phone}</a>
                          {" · "}{a(`pl_${ad.placement}`)}
                          {href && (
                            <>
                              {" · "}
                              <a href={href} target="_blank" rel="noopener noreferrer" className="font-bold text-teal">{a("openLink")}</a>
                            </>
                          )}
                        </p>
                        {ad.notes && <p className="mt-1 text-xs text-muted">📝 {ad.notes}</p>}
                        {live && ad.ends_at && <p className="mt-1 text-xs font-bold text-teal">{a("liveUntil", { date: formatDay(ad.ends_at, locale) })}</p>}
                        {!live && ad.status !== "pending" && (
                          <p className="mt-1 text-xs text-copper">
                            {a(`st_${ad.status === "active" ? "ended" : ad.status}`)}
                            {ad.review_note && ` — ${ad.review_note}`}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 border-t border-line pt-3">
                      <AdControls id={ad.id} live={live} status={ad.status} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null
      )}
    </AdminFrame>
  );
}
