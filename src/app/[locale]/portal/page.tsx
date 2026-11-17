import { getTranslations, setRequestLocale } from "next-intl/server";
import { Wordmark } from "@/components/brand/StarLogo";
import { LanguageSwitch } from "@/components/LanguageSwitch";

/** Venue owners' dashboard on a laptop. PRD P1, P2 (week 11–12). */
export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("portal");
  const cards = [t("calendar"), t("bookings"), t("payouts")];
  return (
    <div className="min-h-dvh">
      <header className="flex items-center justify-between bg-gulf px-6 py-4 text-pearl">
        <Wordmark dark size={20} />
        <LanguageSwitch />
      </header>
      <main className="mx-auto max-w-5xl p-6">
        <h1 className="mb-6 text-3xl font-black text-gulf">{t("title")}</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((c) => (
            <div key={c} className="rounded-2xl border-t-4 border-sadu bg-white p-6 shadow-sm">
              <h2 className="font-bold text-gulf">{c}</h2>
              <p dir="ltr" className="mt-2 text-sm text-ink/50">week 11–12</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
