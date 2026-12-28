import { getTranslations } from "next-intl/server";
import { ScreenTitle, btn } from "@/components/ui";
import { adminWhatsAppLink } from "@/lib/contact";

type Section = { h: string; p: string[] };

/** A plain, readable policy page (privacy policy or terms) built from the message files. */
export async function LegalPage({ doc }: { doc: "privacy" | "terms" }) {
  const t = await getTranslations("legal");
  const sections = t.raw(`${doc}.sections`) as Section[];
  const whatsapp = adminWhatsAppLink();
  return (
    <article className="space-y-5">
      <ScreenTitle>{t(`${doc}.title`)}</ScreenTitle>
      <p className="-mt-3 text-sm text-muted">{t("updated")}</p>
      <p className="leading-8 text-navy">{t(`${doc}.intro`)}</p>
      {sections.map((s) => (
        <section key={s.h} className="rounded-2xl bg-cream p-5">
          <h2 className="mb-2 font-black text-navy">{s.h}</h2>
          <ul className="space-y-2">
            {s.p.map((line) => (
              <li key={line} className="flex gap-3 leading-7 text-navy/90">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden />
                {line}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {whatsapp && (
        <section className="rounded-2xl border border-line p-5">
          <p className="mb-4 text-sm leading-7 text-muted">{t("contact")}</p>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={btn.primary}>
            {t("whatsapp")}
          </a>
        </section>
      )}
    </article>
  );
}
