import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { btn } from "@/components/ui";
import { BookingLinksBox } from "@/components/directory/BookingLinksBox";
import { AdSlot } from "@/components/ads/AdSlot";
import { getBookingLinks } from "@/lib/data/directory";
import { CATEGORIES, categoryColour } from "@/lib/directory";

/** Screen 01 — Explore: hero, the family directory, sports and court-booking links. */
export default async function ExplorePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("explore");
  const s = await getTranslations("sports");
  const d = await getTranslations("directory");
  const bookingLinks = await getBookingLinks(locale);

  const sports = [
    { title: s("football"), sub: t("footballSub"), href: "/discover?sport=football" },
    { title: s("padel"), sub: t("padelSub"), href: "/discover?sport=padel" },
    { title: t("runCycle"), sub: t("runCycleSub"), href: "/groups" },
    { title: t("coaches"), sub: t("coachesSub"), href: "/directory?category=coach" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-navy">{t("title")}</h1>

      {/* Fixed hero photo (AI-generated family on the Kuwait seafront) */}
      <section className="relative overflow-hidden rounded-3xl bg-navy">
        <Image
          src="/images/hero-family-v2.webp"
          alt={t("heroAlt")}
          width={1212}
          height={1297}
          priority
          sizes="(max-width: 576px) 100vw, 576px"
          className="aspect-[4/5] w-full object-cover object-[50%_35%] sm:aspect-square"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/45 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <h2 className="text-2xl font-black uppercase">{t("heroTitle")}</h2>
          <p className="mt-2 text-lg leading-relaxed text-cream">
            {t("line1")}
            <br />
            {t("line2")}
          </p>
          <Link href="/discover" className={`${btn.primary} mt-4`}>
            {t("findGame")}
          </Link>
        </div>
      </section>

      <AdSlot place="home" />

      {/* The family directory */}
      <section>
        <h2 className="text-xl font-black text-navy">{d("homeTitle")}</h2>
        <p className="mt-1 text-sm text-muted">{d("homeSub")}</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <li key={c}>
              <Link
                href={`/directory?category=${c}`}
                className="flex h-full items-center gap-3 rounded-2xl bg-cream px-4 py-4 font-black text-navy transition hover:bg-beige"
              >
                <span className={`h-8 w-1.5 shrink-0 rounded-full ${categoryColour[c]}`} aria-hidden />
                {d(`cat_${c}`)}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/directory" className={`${btn.dark} mt-4`}>
          {d("browseAll")}
        </Link>
      </section>

      <ul className="space-y-3">
        {sports.map((x) => (
          <li key={x.href}>
            <Link
              href={x.href}
              className="flex items-center gap-4 rounded-2xl bg-cream px-5 py-4 transition hover:bg-beige"
            >
              <span>
                <span className="block font-black uppercase text-navy">{x.title}</span>
                <span className="text-sm text-muted">{x.sub}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <BookingLinksBox links={bookingLinks} />
    </div>
  );
}
