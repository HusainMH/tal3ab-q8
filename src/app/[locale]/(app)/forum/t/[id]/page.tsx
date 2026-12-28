import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPosts, getThread } from "@/lib/data/forum";
import { getStaffRole } from "@/lib/data/staff";
import { kickOff, timeAgo } from "../../ForumBits";
import { LiveRefresh, PostActions, ReplyBox, ThreadControls } from "./ThreadClient";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const thread = await getThread(id);
  return { title: thread?.title ?? "TAL3AB" };
}

/** One topic or match room, with its replies. */
export default async function ThreadPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("forum");
  const thread = await getThread(id);
  if (!thread) notFound();

  const supabase = await createClient();
  const [{ data: auth }, staff, posts] = await Promise.all([supabase.auth.getUser(), getStaffRole(), getPosts(id)]);
  const myId = auth.user?.id ?? null;
  const khant = thread.board === "khant";
  const live = khant && thread.status === "open";

  return (
    <div className="space-y-5">
      <Link href={`/forum/${thread.board}`} className="text-sm font-bold text-teal">
        ‹ {khant ? t("khant") : t("kuwait25")}
      </Link>

      <header className={`rounded-3xl p-5 ${khant ? "bg-navy text-white" : "bg-cream text-navy"}`}>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-black">
          {thread.pinned && <span className="rounded-full bg-peach/40 px-2 py-0.5 text-copper">📌 {t("pinned")}</span>}
          {live && (
            <span className="flex items-center gap-1 rounded-full bg-copper px-2 py-0.5 text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden />
              {t("live")}
            </span>
          )}
          {thread.status === "closed" && <span className="rounded-full bg-line px-2 py-0.5 text-muted">🔒 {t("closed")}</span>}
          {thread.status === "hidden" && <span className="rounded-full bg-line px-2 py-0.5 text-muted">{t("hiddenTag")}</span>}
        </div>
        <h1 className="mt-2 text-2xl font-black leading-snug">{thread.title}</h1>
        <p className={`mt-1 text-sm ${khant ? "text-cream/70" : "text-muted"}`}>
          {khant && thread.match_at ? `⏱️ ${kickOff(thread.match_at, locale)}` : `${thread.author_name} · ${timeAgo(thread.created_at, locale)}`}
        </p>
        {thread.body && <p className="mt-3 whitespace-pre-line leading-7">{thread.body}</p>}
      </header>

      {staff && <ThreadControls threadId={thread.id} status={thread.status} pinned={thread.pinned} board={thread.board} />}

      <h2 className="text-sm font-black uppercase tracking-wider text-navy">
        💬 {t("replies", { count: posts.filter((p) => !p.hidden).length })}
      </h2>

      {posts.length === 0 ? (
        <p className="rounded-2xl bg-cream p-6 text-center text-navy/70">{khant ? t("firstBanter") : t("firstReply")}</p>
      ) : (
        <ul className="space-y-2">
          {posts.map((p) => (
            <li key={p.id} className={`rounded-2xl p-4 ${p.hidden ? "border-2 border-dashed border-copper/40 bg-white" : "bg-cream"}`}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-black text-navy">
                  {p.author_name}
                  {p.author_id === myId && <span className="ms-1.5 text-xs font-bold text-teal">({t("you")})</span>}
                </span>
                <span className="shrink-0 text-xs text-muted">{timeAgo(p.created_at, locale)}</span>
              </div>
              {p.hidden && (
                <p className="mt-1 text-xs font-bold text-copper">
                  {t("hiddenPost", { count: p.report_count })}
                </p>
              )}
              <p className="mt-1.5 whitespace-pre-line break-words leading-7 text-navy/90">{p.body}</p>
              <PostActions
                postId={p.id}
                threadId={thread.id}
                authorId={p.author_id}
                mine={p.author_id === myId}
                loggedIn={Boolean(myId)}
                staff={Boolean(staff)}
                hidden={p.hidden}
              />
            </li>
          ))}
        </ul>
      )}

      {thread.status === "open" ? (
        myId ? (
          <ReplyBox threadId={thread.id} khant={khant} />
        ) : (
          <Link href={`/login?next=/forum/t/${thread.id}`} className="block rounded-2xl bg-teal/10 p-4 text-center font-black text-teal">
            {t("loginToWrite")}
          </Link>
        )
      ) : (
        <p className="rounded-2xl bg-line/60 p-4 text-center text-sm font-bold text-muted">🔒 {t("closedNote")}</p>
      )}

      {live && <LiveRefresh seconds={8} />}
    </div>
  );
}
