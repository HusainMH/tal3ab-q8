import { getTranslations, setRequestLocale } from "next-intl/server";
import { MatchCard, type MatchCardData } from "@/components/MatchCard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

// Always fetch fresh matches — never serve a saved copy of the feed.
export const dynamic = "force-dynamic";

// Shown only while Supabase isn't connected, so you can see the design.
const SAMPLE: MatchCardData[] = [
  {
    id: "sample-1",
    sport: "football",
    title: "5×5 · Salmiya",
    startsAt: new Date(Date.now() + 3 * 3600_000).toISOString(),
    pricePerPlayerKwd: 2,
    spotsTotal: 10,
    spotsTaken: 8,
    levelLabel: "2–3",
  },
  {
    id: "sample-2",
    sport: "padel",
    title: "Open padel · Mishref",
    startsAt: new Date(Date.now() + 26 * 3600_000).toISOString(),
    pricePerPlayerKwd: 4.5,
    spotsTotal: 4,
    spotsTaken: 3,
    levelLabel: "3–4",
    womenOnly: true,
  },
];

/** PRD D1: home feed of matches near the player. */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let matches: MatchCardData[] = SAMPLE;
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("match_feed")
      .select("*")
      .gte("starts_at", new Date().toISOString())
      .order("starts_at")
      .limit(20);
    matches = (data ?? []).map((r) => ({
      id: r.id,
      sport: r.sport,
      title: r.title,
      startsAt: r.starts_at,
      pricePerPlayerKwd: Number(r.price_per_player_kwd),
      spotsTotal: r.total_spots,
      spotsTaken: r.spots_taken,
      levelLabel: r.level_min ? `${r.level_min}–${r.level_max}` : undefined,
      womenOnly: r.women_only,
    }));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-gulf">{t("home.title")}</h1>
        <span className="rounded-full bg-sadu px-4 py-1 text-sm font-bold text-pearl">
          {t("home.playTonight")}
        </span>
      </div>
      {!isSupabaseConfigured && (
        <p className="rounded-xl bg-sand-light p-3 text-sm text-ink/80">{t("common.notConfigured")}</p>
      )}
      {matches.length === 0 ? (
        <p className="py-10 text-center text-ink/60">{t("home.empty")}</p>
      ) : (
        matches.map((m) => <MatchCard key={m.id} m={m} />)
      )}
    </div>
  );
}
