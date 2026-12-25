import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Wordmark, StarLogo } from "@/components/brand/StarLogo";
import { SaduBorder } from "@/components/brand/SaduBorder";
import { SiteFooter } from "@/components/SiteFooter";
import { LanguageSwitch } from "@/components/LanguageSwitch";

/** tal3abq8.com — the public front door. */
export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const b = await getTranslations("brand");

  const features = [
    { title: t("featureTeamTitle"), body: t("featureTeamBody"), color: "bg-teal" },
    { title: t("featurePadelTitle"), body: t("featurePadelBody"), color: "bg-teal" },
    { title: t("featureGroupsTitle"), body: t("featureGroupsBody"), color: "bg-copper" },
    { title: t("featureTrustTitle"), body: t("featureTrustBody"), color: "bg-peach" },
  ];

  return (
    <main className="min-h-dvh">
      <SaduBorder />
      <section className="bg-navy text-cream">
        <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Wordmark dark size={22} />
          <LanguageSwitch />
        </header>

        <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 pb-16 pt-8 md:grid-cols-2">
          <div>
            <h1 className="text-5xl font-black leading-tight md:text-6xl">{t("heroTitle")}</h1>
            <p className="mt-4 text-lg text-cream/85">{t("heroSubtitle")}</p>
            <Link
              href="/home"
              className="mt-8 inline-block rounded-full bg-teal px-8 py-3 text-lg font-bold text-white shadow-lg hover:brightness-110"
            >
              {t("cta")}
            </Link>
            <p className="mt-6 text-peach">
              {b("tagline")}
            </p>
          </div>
          <div className="flex justify-center">
            <StarLogo size={260} />
          </div>
        </div>
      </section>
      <SaduBorder />

      <section className="mx-auto grid max-w-5xl gap-4 px-4 py-12 sm:grid-cols-2">
        {features.map((f) => (
          <article key={f.title} className="rounded-2xl bg-white p-6 shadow-sm">
            <span className={`mb-3 block h-2 w-10 rounded-full ${f.color}`} />
            <h2 className="text-xl font-bold text-navy">{f.title}</h2>
            <p className="mt-2 text-navy/75">{f.body}</p>
          </article>
        ))}
      </section>

      <div className="px-6 pb-10">
        <p className="text-center text-sm text-navy/60">{b("promise")}</p>
        <SiteFooter />
      </div>
    </main>
  );
}
