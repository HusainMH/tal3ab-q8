import { getTranslations, setRequestLocale } from "next-intl/server";
import { ScreenTitle, SampleNote } from "@/components/ui";

/** Activity tab — notifications (PRD C2). (Not drawn on the boards; follows their style.) */
export default async function ActivityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("activity");

  const items = [
    { key: "joined", dot: "bg-teal", ago: "5" },
    { key: "spotOpened", dot: "bg-teal", ago: "40" },
    { key: "reminder", dot: "bg-peach", ago: "90" },
    { key: "heat", dot: "bg-copper", ago: "180" },
  ] as const;

  return (
    <div>
      <ScreenTitle>{t("title")}</ScreenTitle>
      <SampleNote text={t("sample")} />
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.key} className="flex gap-4 rounded-2xl bg-cream p-4">
            <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${i.dot}`} aria-hidden />
            <div>
              <p className="font-bold text-navy">{t(`${i.key}Title`)}</p>
              <p className="text-sm text-muted">{t(`${i.key}Body`)}</p>
              <p className="mt-1 text-xs text-navy/40">{t("minutesAgo", { count: Number(i.ago) })}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
