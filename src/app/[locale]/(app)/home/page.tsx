import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { btn } from "@/components/ui";

/** Screen 01 — Landing / Explore: first impression & sports discovery (PRD D1). */
export default async function ExplorePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("explore");
  const s = await getTranslations("sports");

  const sports = [
    { title: s("football"), sub: t("footballSub"), href: "/discover?sport=football", bar: "bg-teal" },
    { title: s("padel"), sub: t("padelSub"), href: "/discover?sport=padel", bar: "bg-teal" },
    { title: t("runCycle"), sub: t("runCycleSub"), href: "/groups", bar: "bg-copper" },
    { title: t("coaches"), sub: t("coachesSub"), href: "/coaches", bar: "bg-peach" },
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
    </div>
  );
}
