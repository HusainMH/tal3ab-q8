import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatKwd } from "@/lib/core/money";
import type { Sport } from "@/lib/core/types";

export type MatchCardData = {
  id: string;
  sport: Sport;
  title: string;
  startsAt: string; // ISO
  pricePerPlayerKwd: number;
  spotsTotal: number;
  spotsTaken: number;
  levelLabel?: string;
  womenOnly?: boolean;
};

const sportColor: Record<Sport, string> = {
  football: "bg-palm",
  padel: "bg-turquoise",
  running: "bg-sadu",
  cycling: "bg-gulf",
};

/** The "مباراة 5×5 · السالمية — باقي 2" card from the brand guide. */
export function MatchCard({ m }: { m: MatchCardData }) {
  const t = useTranslations();
  const locale = useLocale();
  const left = m.spotsTotal - m.spotsTaken;
  const when = new Intl.DateTimeFormat(locale === "ar" ? "ar-KW" : "en-KW", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kuwait",
  }).format(new Date(m.startsAt));

  return (
    <Link href={`/match/${m.id}`} className="block rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className={`rounded-full px-3 py-0.5 text-xs font-bold text-pearl ${sportColor[m.sport]}`}>
          {t(`sports.${m.sport}`)}
        </span>
        {m.womenOnly && (
          <span className="rounded-full bg-sand-light px-3 py-0.5 text-xs font-bold text-sadu">
            {t("common.womenOnly")}
          </span>
        )}
      </div>
      <h3 className="mt-2 text-lg font-bold text-gulf">{m.title}</h3>
      <p className="text-sm text-ink/70">
        {when}
        {m.levelLabel ? ` · ${t("common.level")} ${m.levelLabel}` : ""} ·{" "}
        {formatKwd(m.pricePerPlayerKwd, locale)} {t("common.perPlayer")}
      </p>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: m.spotsTotal }).map((_, i) => (
            <span
              key={i}
              className={`h-3 w-3 rounded-full ${i < m.spotsTaken ? "bg-palm" : "border-2 border-dashed border-palm"}`}
            />
          ))}
        </div>
        <span className="font-black text-sadu">{t("common.spotsLeft", { count: left })}</span>
      </div>
    </Link>
  );
}
