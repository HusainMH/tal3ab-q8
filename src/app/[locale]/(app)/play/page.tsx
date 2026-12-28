import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ScreenTitle } from "@/components/ui";

/** Play tab: every real way to get playing today, plus what is coming next. */
export default async function PlayPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("play");

  const ready = [
    { href: "/courts", emoji: "🏟️", title: t("courtsTitle"), sub: t("courtsSub"), tone: "bg-navy text-cream", subTone: "text-cream/75" },
    { href: "/directory?category=academy", emoji: "⚽", title: t("academiesTitle"), sub: t("academiesSub") },
    { href: "/directory?category=gym", emoji: "🏋️", title: t("gymsTitle"), sub: t("gymsSub") },
    { href: "/directory?category=coach", emoji: "🧑‍🏫", title: t("coachesTitle"), sub: t("coachesSub") },
  ];
  const soon = [
    { emoji: "🙋", title: t("openGamesTitle"), sub: t("openGamesSub") },
    { emoji: "⚔️", title: t("challengesTitle"), sub: t("challengesSub") },
    { emoji: "🏆", title: t("tournamentsTitle"), sub: t("tournamentsSub") },
  ];

  return (
    <div>
      <ScreenTitle>{t("hubTitle")}</ScreenTitle>
      <p className="-mt-2 mb-5 text-muted">{t("hubSub")}</p>

      <ul className="space-y-3">
        {ready.map((c) => (
          <li key={c.href}>
            <Link
              href={c.href}
              className={`flex items-center gap-4 rounded-2xl p-5 transition hover:brightness-95 ${c.tone ?? "bg-cream text-navy"}`}
            >
              <span className="text-3xl" aria-hidden>
                {c.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-black">{c.title}</span>
                <span className={`mt-0.5 block text-sm ${c.subTone ?? "text-muted"}`}>{c.sub}</span>
              </span>
              <span aria-hidden className="text-xl rtl:rotate-180">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mb-3 mt-8 text-sm font-black uppercase tracking-wider text-navy">{t("soonTitle")}</h2>
      <ul className="space-y-2">
        {soon.map((c) => (
          <li key={c.title} className="flex items-center gap-4 rounded-2xl border-2 border-dashed border-line p-4">
            <span className="text-2xl opacity-70" aria-hidden>
              {c.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-black text-navy">{c.title}</span>
              <span className="block text-sm text-muted">{c.sub}</span>
            </span>
            <span className="rounded-full bg-peach/30 px-2.5 py-1 text-xs font-black text-copper">{t("soon")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
