import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ScreenTitle } from "@/components/ui";
import { getOpenRooms, getThreads } from "@/lib/data/forum";
import { ForumRules } from "./ForumBits";

/** The forum front door: خنت حيلي (match rooms) and كويت 25 (general sports talk). */
export default async function ForumPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("forum");
  const [rooms, topics] = await Promise.all([getOpenRooms(5), getThreads("kuwait25", 5)]);

  return (
    <div className="space-y-6">
      <ScreenTitle>{t("title")}</ScreenTitle>
      <p className="-mt-4 text-muted">{t("subtitle")}</p>

      <Link href="/forum/khant" className="block overflow-hidden rounded-3xl bg-navy p-6 text-white transition hover:brightness-110">
        <span className="flex items-center justify-between">
          <span className="text-2xl font-black">🔥 {t("khant")}</span>
          {rooms.length > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-copper px-3 py-1 text-xs font-black">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" aria-hidden />
              {t("liveRooms", { count: rooms.length })}
            </span>
          )}
        </span>
        <span className="mt-2 block text-cream/80">{t("khantSub")}</span>
        {rooms.length > 0 && (
          <span className="mt-4 block space-y-2">
            {rooms.slice(0, 3).map((r) => (
              <span key={r.id} className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold">
                <span className="truncate">{r.title}</span>
                <span className="shrink-0 ps-3 text-peach">💬 {r.post_count}</span>
              </span>
            ))}
          </span>
        )}
      </Link>

      <Link href="/forum/kuwait25" className="block rounded-3xl bg-cream p-6 transition hover:bg-beige">
        <span className="text-2xl font-black text-navy">🕰️ {t("kuwait25")}</span>
        <span className="mt-2 block text-muted">{t("kuwait25Sub")}</span>
        {topics.length > 0 && (
          <span className="mt-4 block space-y-2">
            {topics.slice(0, 3).map((x) => (
              <span key={x.id} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-bold text-navy">
                <span className="truncate">{x.title}</span>
                <span className="shrink-0 ps-3 text-muted">💬 {x.post_count}</span>
              </span>
            ))}
          </span>
        )}
      </Link>

      <ForumRules />
    </div>
  );
}
