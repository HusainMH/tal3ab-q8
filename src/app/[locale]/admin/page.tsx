import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getStaffRole } from "@/lib/data/staff";
import { AdminFrame } from "./directory/shared";

/** The team's control room. Admin + moderators get in; some cards are admin-only. */
export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const role = await getStaffRole();
  if (!role) notFound();

  const t = await getTranslations("admin");
  const later = role === "admin" ? [t("licences"), t("disputes")] : [];
  return (
    <AdminFrame title={t("title")}>
      <p className="-mt-4 mb-6 text-sm text-muted">{role === "admin" ? t("youAdmin") : t("youModerator")}</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          href="/admin/directory"
          className="rounded-2xl border-t-4 border-teal bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <h2 className="font-black text-navy">{t("directory")}</h2>
          <p className="mt-2 text-sm text-muted">{t("directorySub")}</p>
        </Link>
        <Link
          href="/admin/venues"
          className="rounded-2xl border-t-4 border-copper bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <h2 className="font-black text-navy">{t("venues")}</h2>
          <p className="mt-2 text-sm text-muted">{t("venuesSub")}</p>
        </Link>
        <Link
          href="/admin/ads"
          className="rounded-2xl border-t-4 border-peach bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <h2 className="font-black text-navy">{t("ads")}</h2>
          <p className="mt-2 text-sm text-muted">{t("adsSub")}</p>
        </Link>
        <Link
          href="/admin/forum"
          className="rounded-2xl border-t-4 border-navy bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <h2 className="font-black text-navy">{t("forum")}</h2>
          <p className="mt-2 text-sm text-muted">{t("forumSub")}</p>
        </Link>
        {later.map((c) => (
          <div key={c} className="rounded-2xl border-t-4 border-line bg-white p-6 shadow-sm">
            <h2 className="font-bold text-navy/60">{c}</h2>
            <p className="mt-2 text-sm text-muted">{t("soon")}</p>
          </div>
        ))}
      </div>
    </AdminFrame>
  );
}
