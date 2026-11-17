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
    { title: s("football"), sub: t("footballSub"), href: "/discover?sport=football", bar: "bg-palm" },
    { title: s("padel"), sub: t("padelSub"), href: "/discover?sport=padel", bar: "bg-turquoise" },
    { title: t("runCycle"), sub: t("runCycleSub"), href: "/groups", bar: "bg-sadu" },
    { title: t("coaches"), sub: t("coachesSub"), href: "/coaches", bar: "bg-sand" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-gulf">{t("title")}</h1>

      <section className="rounded-3xl bg-sand-light p-6">
        <h2 className="text-2xl font-black uppercase text-gulf">{t("heroTitle")}</h2>
        <p className="mt-3 text-lg leading-relaxed text-gulf">
          {t("line1")}
          <br />
          {t("line2")}
        </p>
        <Link href="/discover" className={`${btn.primary} mt-5`}>
          {t("findGame")}
        </Link>
      </section>

      <ul className="space-y-3">
        {sports.map((x) => (
          <li key={x.href}>
            <Link
              href={x.href}
              className="flex items-center gap-4 rounded-2xl bg-pearl px-5 py-4 transition hover:bg-sand-light"
            >
              <span className={`h-9 w-1.5 rounded-full ${x.bar}`} aria-hidden />
              <span>
                <span className="block font-black uppercase text-gulf">{x.title}</span>
                <span className="text-sm text-gulf/60">{x.sub}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
