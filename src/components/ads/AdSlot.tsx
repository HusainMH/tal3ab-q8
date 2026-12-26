import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getActiveAds } from "@/lib/data/ads";
import { AD_PRICE_KWD } from "@/lib/ads";
import { AdSlider } from "./AdSlider";

/** Ad space on a page: the live ads, or an "advertise here" card when there are none. */
export async function AdSlot({ place }: { place: "home" | "directory" }) {
  const [ads, t] = await Promise.all([getActiveAds(place), getTranslations("ads")]);
  if (ads.length) return <AdSlider ads={ads} label={t("label")} />;
  return (
    <Link
      href="/advertise"
      className="flex items-center justify-between gap-3 rounded-3xl border-2 border-dashed border-copper/40 bg-white p-5 transition hover:bg-cream"
    >
      <span>
        <span className="block font-black text-navy">{t("houseTitle")}</span>
        <span className="mt-1 block text-sm text-muted">{t("houseBody", { price: AD_PRICE_KWD })}</span>
      </span>
      <span className="shrink-0 rounded-full bg-copper px-4 py-2 text-sm font-black text-white">{t("houseCta")}</span>
    </Link>
  );
}
