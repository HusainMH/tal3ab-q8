import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getStaffRole } from "@/lib/data/staff";
import { createClient } from "@/lib/supabase/server";
import { formatKwd } from "@/lib/core/money";
import { ltr } from "@/lib/format";
import type { VenueRow } from "@/lib/data/venues";
import { AdminFrame } from "../directory/shared";
import { ReviewButtons } from "./ReviewButtons";

/** Team page: courts waiting for approval, and the ones already open. */
export default async function AdminVenuesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!(await getStaffRole())) notFound();
  const t = await getTranslations();
  const a = (k: string) => t(`adminVenues.${k}`);

  const supabase = await createClient();
  const { data } = await supabase
    .from("venues")
    .select("id, owner_id, name_ar, name_en, address, phone, whatsapp, map_url, open_hour, close_hour, status, review_note, created_at, areas(name_ar, name_en), courts(id, sport, name, price_per_hour_kwd), profiles(full_name)")
    .order("created_at", { ascending: false })
    .returns<(VenueRow & { profiles: { full_name: string | null } | null })[]>();
  const venues = data ?? [];
  const groups = (["pending", "verified", "suspended"] as const).map((s) => ({ s, list: venues.filter((v) => v.status === s) }));

  return (
    <AdminFrame title={a("title")} back={{ href: "/admin", label: t("adminDir.backAdmin") }}>
      {venues.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-muted">{a("none")}</p>}
      {groups.map(({ s, list }) =>
        list.length ? (
          <section key={s} className="mb-8">
            <h2 className="mb-3 font-black text-navy">
              {a(`g_${s}`)} ({list.length})
            </h2>
            <ul className="space-y-3">
              {list.map((v) => (
                <li key={v.id} className="rounded-2xl bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-black text-navy">{locale === "ar" ? v.name_ar : v.name_en}</p>
                      <p className="text-sm text-muted">
                        {[v.areas ? (locale === "ar" ? v.areas.name_ar : v.areas.name_en) : null, v.address].filter(Boolean).join(" — ")}
                      </p>
                    </div>
                    <ReviewButtons id={v.id} status={v.status} />
                  </div>
                  <p className="mt-2 text-sm text-navy">
                    {a("owner")}: {v.profiles?.full_name ?? "—"} ·{" "}
                    {v.phone && <a href={`tel:${v.phone.replace(/\s/g, "")}`} className="font-bold text-teal" dir="ltr">{v.phone}</a>}
                    {" · "}
                    {ltr(`${v.open_hour}:00–${v.close_hour}:00`)}
                    {v.map_url && (
                      <>
                        {" · "}
                        <a href={v.map_url} target="_blank" rel="noopener noreferrer" className="font-bold text-teal">{t("directory.map")}</a>
                      </>
                    )}
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {v.courts.map((c) => (
                      <li key={c.id} className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-navy">
                        {c.name} · {t(`tags.${c.sport}`)} · {formatKwd(Number(c.price_per_hour_kwd), locale)}
                      </li>
                    ))}
                  </ul>
                  {v.review_note && <p className="mt-2 text-xs text-copper">{a("note")}: {v.review_note}</p>}
                </li>
              ))}
            </ul>
          </section>
        ) : null
      )}
    </AdminFrame>
  );
}
