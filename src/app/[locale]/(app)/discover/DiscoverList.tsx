"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Chip, fieldClass } from "@/components/ui";
import type { Sport } from "@/lib/core/types";

export type DiscoverItem = {
  id: string;
  href: string;
  sport: Sport;
  heading: string;
  place: string;
  when: string;
  meta: string;
  startsAt: string;
  womenOnly: boolean;
  search: string;
};

const bar: Record<Sport, string> = {
  football: "bg-palm",
  padel: "bg-turquoise",
  running: "bg-sadu",
  cycling: "bg-gulf",
};

const SPORT_FILTERS: Sport[] = ["football", "padel", "running", "cycling"];
const TONIGHT_HOURS = 6; // PRD D3: "everything available in the next 6 hours"

export function DiscoverList({ items, initialSport }: { items: DiscoverItem[]; initialSport?: string }) {
  const t = useTranslations();
  const [query, setQuery] = useState("");
  const [sport, setSport] = useState<Sport | null>(
    SPORT_FILTERS.includes(initialSport as Sport) ? (initialSport as Sport) : null
  );
  const [tonight, setTonight] = useState(false);
  const [womenOnly, setWomenOnly] = useState(false);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    return items.filter((i) => {
      if (sport && i.sport !== sport) return false;
      if (womenOnly && !i.womenOnly) return false;
      if (tonight) {
        const start = new Date(i.startsAt).getTime();
        if (start < now || start > now + TONIGHT_HOURS * 3600_000) return false;
      }
      return !q || i.search.toLowerCase().includes(q);
    });
  }, [items, query, sport, tonight, womenOnly]);

  const clear = () => {
    setQuery("");
    setSport(null);
    setTonight(false);
    setWomenOnly(false);
  };

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("discover.search")}
        className={fieldClass}
      />

      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {SPORT_FILTERS.map((s) => (
          <Chip key={s} active={sport === s} onClick={() => setSport(sport === s ? null : s)}>
            {t(`sports.${s}`)}
          </Chip>
        ))}
        <Chip active={tonight} onClick={() => setTonight(!tonight)}>
          {t("discover.tonight")}
        </Chip>
        <Chip active={womenOnly} onClick={() => setWomenOnly(!womenOnly)}>
          {t("common.womenOnly")}
        </Chip>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-2xl bg-pearl p-6 text-center">
          <p className="text-gulf/70">{t("discover.empty")}</p>
          <button onClick={clear} className="mt-3 text-sm font-bold text-turquoise">
            {t("discover.clear")}
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((i) => (
            <li key={i.id}>
              <Link href={i.href} className="flex gap-4 rounded-2xl bg-pearl p-5 transition hover:bg-sand-light">
                <span className={`h-12 w-1.5 shrink-0 rounded-full ${bar[i.sport]}`} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-black uppercase text-gulf">{i.heading}</span>
                    {i.womenOnly && (
                      <span className="shrink-0 rounded-full bg-sand-light px-2.5 py-0.5 text-[11px] font-bold text-sadu">
                        {t("common.womenOnly")}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-sm text-gulf/60">{i.place}</span>
                  <span className="mt-2 block text-sm text-gulf">{i.when}</span>
                  <span className="mt-2 block text-sm font-bold text-sadu">{i.meta}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
