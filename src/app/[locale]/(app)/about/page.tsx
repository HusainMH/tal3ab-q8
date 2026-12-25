import { getTranslations, setRequestLocale } from "next-intl/server";
import { ScreenTitle, btn } from "@/components/ui";
import { adminWhatsAppLink } from "@/lib/contact";

/** "من نحن" — who we are, mission, vision and goals. */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const whatsapp = adminWhatsAppLink();
  const goals = [t("goal1"), t("goal2"), t("goal3"), t("goal4")];

  return (
    <div className="space-y-5">
      <ScreenTitle>{t("title")}</ScreenTitle>
      <p className="leading-8 text-navy">{t("intro")}</p>

      <section className="rounded-2xl bg-cream p-5">
        <h2 className="mb-2 font-black text-copper">{t("missionTitle")}</h2>
        <p className="leading-7 text-navy">{t("mission")}</p>
      </section>

      <section className="rounded-2xl bg-navy p-5 text-white">
        <h2 className="mb-2 font-black text-peach">{t("visionTitle")}</h2>
        <p className="leading-7">{t("vision")}</p>
      </section>

      <section className="rounded-2xl bg-cream p-5">
        <h2 className="mb-3 font-black text-copper">{t("goalsTitle")}</h2>
        <ul className="space-y-3">
          {goals.map((g, i) => (
            <li key={i} className="flex gap-3 leading-7 text-navy">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-teal" aria-hidden />
              {g}
            </li>
          ))}
        </ul>
      </section>

      {whatsapp && (
        <section className="rounded-2xl border border-line p-5">
          <h2 className="mb-2 font-black text-navy">{t("contactTitle")}</h2>
          <p className="mb-4 text-sm leading-7 text-muted">{t("contact")}</p>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={btn.primary}>
            {t("whatsapp")}
          </a>
        </section>
      )}
    </div>
  );
}
