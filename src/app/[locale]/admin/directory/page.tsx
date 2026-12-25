import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { btn } from "@/components/ui";
import { getStaffRole } from "@/lib/data/staff";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/directory";
import { AdminFrame } from "./shared";

type Row = {
  id: string;
  slug: string;
  category: Category;
  status: "draft" | "published" | "hidden";
  name_ar: string;
  name_en: string;
  verified: boolean;
  featured: boolean;
  is_sample: boolean;
  updated_at: string;
};

const statusTone = {
  published: "bg-teal/10 text-teal",
  draft: "bg-beige text-copper",
  hidden: "bg-line text-muted",
} as const;

/** Team page: every listing (drafts and hidden too), with add / edit / delete. Admin + moderators only. */
export default async function AdminDirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { locale } = await params;
  const { saved, deleted } = await searchParams;
  setRequestLocale(locale);
  if (!(await getStaffRole())) notFound();

  const t = await getTranslations();
  const a = (k: string) => t(`adminDir.${k}`);
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select("id, slug, category, status, name_ar, name_en, verified, featured, is_sample, updated_at")
    .order("updated_at", { ascending: false })
    .returns<Row[]>();
  const rows = data ?? [];

  return (
    <AdminFrame title={a("title")} back={{ href: "/admin", label: a("backAdmin") }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{a("count").replace("{n}", String(rows.length))}</p>
        <Link href="/admin/directory/new" className={btn.primary}>
          + {a("add")}
        </Link>
      </div>

      {(saved || deleted) && (
        <p role="status" className="mb-4 rounded-2xl bg-teal/10 p-4 text-sm font-bold text-teal">
          {saved ? a("savedMsg") : a("deletedMsg")}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-muted">{a("none")}</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white shadow-sm">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-black text-navy">{locale === "ar" ? r.name_ar : r.name_en}</p>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-muted">{t(`directory.one_${r.category}`)}</span>
                  <span className={`rounded-full px-2 py-0.5 font-bold ${statusTone[r.status]}`}>{a(`st_${r.status}`)}</span>
                  {r.verified && <span className="font-bold text-teal">✔ {t("directory.verified")}</span>}
                  {r.featured && <span className="font-bold text-copper">★ {t("directory.featured")}</span>}
                  {r.is_sample && <span className="font-bold text-copper">{t("directory.sampleBadge")}</span>}
                </p>
              </div>
              {r.status === "published" && (
                <Link href={`/club/${r.slug}`} className="text-sm font-bold text-teal">
                  {a("view")}
                </Link>
              )}
              <Link href={`/admin/directory/${r.id}`} className={btn.dark}>
                {a("edit")}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminFrame>
  );
}
