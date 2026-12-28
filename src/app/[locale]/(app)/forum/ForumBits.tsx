import { getTranslations } from "next-intl/server";

/** The house rules, shown on the forum pages. */
export async function ForumRules({ compact = false }: { compact?: boolean }) {
  const t = await getTranslations("forum");
  const rules = [t("rule1"), t("rule2"), t("rule3"), t("rule4")];
  return (
    <section className={`rounded-2xl border-2 border-dashed border-line ${compact ? "p-4" : "p-5"}`}>
      <h2 className="font-black text-navy">📜 {t("rulesTitle")}</h2>
      <ul className="mt-2 space-y-1.5 text-sm leading-6 text-navy/80">
        {rules.map((r) => (
          <li key={r} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-copper" aria-hidden />
            {r}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "منذ ٥ دقايق" style time, in Kuwait time. */
export function timeAgo(iso: string, locale: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  const rtf = new Intl.RelativeTimeFormat(locale === "ar" ? "ar-KW" : "en", { numeric: "auto" });
  if (s < 60) return rtf.format(-s, "second");
  if (s < 3600) return rtf.format(-Math.round(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.round(s / 3600), "hour");
  if (s < 86400 * 30) return rtf.format(-Math.round(s / 86400), "day");
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-KW" : "en-GB", { dateStyle: "medium", timeZone: "Asia/Kuwait" }).format(new Date(iso));
}

export function kickOff(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-KW" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kuwait",
  }).format(new Date(iso));
}
