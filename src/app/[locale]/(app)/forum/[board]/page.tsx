import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ScreenTitle } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { getThreads } from "@/lib/data/forum";
import { getStaffRole } from "@/lib/data/staff";
import { isBoard } from "@/lib/forum";
import { ForumRules, kickOff, timeAgo } from "../ForumBits";
import { NewThreadForm } from "./NewThreadForm";

/** One board: خنت حيلي match rooms, or كويت 25 topics. */
export default async function BoardPage({ params }: { params: Promise<{ locale: string; board: string }> }) {
  const { locale, board } = await params;
  if (!isBoard(board)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("forum");
  const supabase = await createClient();
  const [{ data: auth }, staff, threads] = await Promise.all([supabase.auth.getUser(), getStaffRole(), getThreads(board, 100)]);
  const loggedIn = Boolean(auth.user);
  const canStart = board === "kuwait25" ? loggedIn : Boolean(staff);
  const khant = board === "khant";

  return (
    <div className="space-y-5">
      <Link href="/forum" className="text-sm font-bold text-teal">
        ‹ {t("title")}
      </Link>
      <ScreenTitle>{khant ? `🔥 ${t("khant")}` : `🕰️ ${t("kuwait25")}`}</ScreenTitle>
      <p className="-mt-4 text-muted">{khant ? t("khantSub") : t("kuwait25Sub")}</p>

      {canStart ? (
        <NewThreadForm board={board} />
      ) : !loggedIn ? (
        <Link href={`/login?next=/forum/${board}`} className="block rounded-2xl bg-teal/10 p-4 text-center font-black text-teal">
          {t("loginToWrite")}
        </Link>
      ) : (
        <p className="rounded-2xl bg-cream p-4 text-sm text-muted">{t("roomsByStaff")}</p>
      )}

      {threads.length === 0 ? (
        <p className="rounded-2xl bg-cream p-6 text-center text-navy/70">{khant ? t("noRooms") : t("noTopics")}</p>
      ) : (
        <ul className="space-y-3">
          {threads.map((x) => (
            <li key={x.id}>
              <Link
                href={`/forum/t/${x.id}`}
                className={`block rounded-2xl p-4 transition ${
                  x.status === "open" && khant ? "bg-navy text-white hover:brightness-110" : "bg-cream text-navy hover:bg-beige"
                } ${x.status === "hidden" ? "opacity-50" : ""}`}
              >
                <span className="flex flex-wrap items-center gap-1.5 text-xs font-black">
                  {x.pinned && <span className="rounded-full bg-peach/40 px-2 py-0.5 text-copper">📌 {t("pinned")}</span>}
                  {x.status === "open" && khant && (
                    <span className="flex items-center gap-1 rounded-full bg-copper px-2 py-0.5 text-white">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden />
                      {t("live")}
                    </span>
                  )}
                  {x.status === "closed" && <span className="rounded-full bg-line px-2 py-0.5 text-muted">🔒 {t("closed")}</span>}
                  {x.status === "hidden" && <span className="rounded-full bg-line px-2 py-0.5 text-muted">{t("hiddenTag")}</span>}
                </span>
                <span className="mt-1.5 block text-lg font-black leading-snug">{x.title}</span>
                <span className={`mt-1 block text-sm ${x.status === "open" && khant ? "text-cream/70" : "text-muted"}`}>
                  {khant && x.match_at ? `⏱️ ${kickOff(x.match_at, locale)} · ` : `${x.author_name} · `}
                  💬 {x.post_count} · {timeAgo(x.last_post_at, locale)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ForumRules compact />
    </div>
  );
}
