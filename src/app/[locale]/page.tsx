import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Wordmark, StarLogo } from "@/components/brand/StarLogo";
import { SaduBorder } from "@/components/brand/SaduBorder";
import { LanguageSwitch } from "@/components/LanguageSwitch";

/** tal3abq8.com — the public front door. */
export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const b = await getTranslations("brand");

  const features = [
    { title: t("featureTeamTitle"), body: t("featureTeamBody"), color: "bg-palm" },
    { title: t("featurePadelTitle"), body: t("featurePadelBody"), color: "bg-turquoise" },
    { title: t("featureGroupsTitle"), body: t("featureGroupsBody"), color: "bg-sadu" },
    { title: t("featureTrustTitle"), body: t("featureTrustBody"), color: "bg-sand" },
  ];

  return (
    <main className="min-h-dvh">
      <SaduBorder />
      <section className="bg-gulf text-pearl">
        <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Wordmark dark size={22} />
          <LanguageSwitch />
        </header>

        <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 pb-16 pt-8 md:grid-cols-2">
          <div>
            <h1 className="text-5xl font-black leading-tight md:text-6xl">{t("heroTitle")}</h1>
            <p className="mt-4 text-lg text-pearl/85">{t("heroSubtitle")}</p>
            <Link
              href="/home"
              className="mt-8 inline-block rounded-full bg-sadu px-8 py-3 text-lg font-bold text-pearl shadow-lg hover:brightness-110"
            >
              {t("cta")}
            </Link>
            <p className="mt-6 text-sand">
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
            <h2 className="text-xl font-bold text-gulf">{f.title}</h2>
            <p className="mt-2 text-ink/75">{f.body}</p>
          </article>
        ))}
      </section>

      <footer className="pb-10 text-center text-sm text-ink/60">{b("promise")}</footer>
    </main>
  );
}
