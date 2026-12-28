import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getStaffRole } from "@/lib/data/staff";
import { getActiveBans, getReportedPosts } from "@/lib/data/forum";
import { formatDay } from "@/lib/format";
import { AdminFrame } from "../directory/shared";
import { ReportedActions, UnbanButton } from "./ForumAdminClient";

/** Moderators: reported posts first, then who is banned. */
export default async function AdminForumPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!(await getStaffRole())) notFound();
  const t = await getTranslations();
  const f = (k: string, v?: Record<string, string | number>) => t(`adminForum.${k}`, v);
  const [reported, bans] = await Promise.all([getReportedPosts(), getActiveBans()]);

  return (
    <AdminFrame title={f("title")} back={{ href: "/admin", label: t("adminDir.backAdmin") }}>
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/forum/khant" className="rounded-full bg-navy px-4 py-2 text-sm font-black text-white">🔥 {f("openRoom")}</Link>
        <Link href="/forum/kuwait25" className="rounded-full bg-white px-4 py-2 text-sm font-black text-navy shadow-sm">🕰️ {t("forum.kuwait25")}</Link>
      </div>

      <h2 className="mb-3 text-lg font-black text-navy">🚩 {f("reported", { count: reported.length })}</h2>
      {reported.length === 0 ? (
        <p className="mb-8 rounded-2xl bg-white p-6 text-center text-muted">{f("noReports")}</p>
      ) : (
        <ul className="mb-8 space-y-3">
          {reported.map((p) => (
            <li key={p.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-black text-navy">{p.author_name}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${p.hidden ? "bg-copper/15 text-copper" : "bg-peach/30 text-copper"}`}>
                  🚩 {p.report_count} · {p.hidden ? f("hiddenAuto") : f("stillShown")}
                </span>
              </div>
              <Link href={`/forum/t/${p.thread_id}`} className="mt-1 block text-xs font-bold text-teal">
                {p.forum_threads?.title ?? "—"}
              </Link>
              <p className="mt-2 whitespace-pre-line rounded-xl bg-cream p-3 leading-7 text-navy">{p.body}</p>
              <ReportedActions postId={p.id} threadId={p.thread_id} authorId={p.author_id} hidden={p.hidden} />
            </li>
          ))}
        </ul>
      )}

      <h2 className="mb-3 text-lg font-black text-navy">⛔ {f("bans", { count: bans.length })}</h2>
      {bans.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-muted">{f("noBans")}</p>
      ) : (
        <ul className="space-y-2">
          {bans.map((b) => (
            <li key={b.user_id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
              <span>
                <span className="block font-black text-navy">{b.name}</span>
                <span className="text-sm text-muted">{f("until", { date: formatDay(b.until, locale) })}{b.reason ? ` · ${b.reason}` : ""}</span>
              </span>
              <UnbanButton userId={b.user_id} />
            </li>
          ))}
        </ul>
      )}
    </AdminFrame>
  );
}
