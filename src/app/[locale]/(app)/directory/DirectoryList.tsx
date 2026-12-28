"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Chip, fieldClass } from "@/components/ui";
import { FeaturedBadge, SampleBadge, VerifiedBadge, useAgeLabel } from "@/components/directory/ListingBits";
import { AUDIENCES, CATEGORIES, categorySoft, placeEmoji, distanceKm, normalizeSearch, type Audience, type Category, type ListingCard, type Tag } from "@/lib/directory";

type Props = {
  items: ListingCard[];
  areas: { id: number; name: string }[];
  initialCategory?: Category;
};

export function DirectoryList({ items, areas, initialCategory }: Props) {
  const t = useTranslations();
  const ageLabel = useAgeLabel();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | null>(initialCategory ?? null);
  const [audience, setAudience] = useState<Audience | null>(null);
  const [areaId, setAreaId] = useState<number | null>(null);
  const [tag, setTag] = useState<Tag | null>(null);
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState(false);

  function nearMe() {
    if (me) return setMe(null);
    if (!("geolocation" in navigator)) return setLocError(true);
    setLocating(true);
    setLocError(false);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMe({ lat: p.coords.latitude, lng: p.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocError(true);
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }

  // Only offer sports and areas that actually appear in the listings.
  const tagsInUse = useMemo(() => [...new Set(items.flatMap((i) => i.tags))], [items]);
  const areasInUse = useMemo(() => areas.filter((a) => items.some((i) => i.areaId === a.id)), [areas, items]);

  const shown = useMemo(() => {
    const q = normalizeSearch(query);
    const list = items.filter((i) => {
      if (category && i.category !== category) return false;
      if (audience && !i.audiences.includes(audience)) return false;
      if (areaId && i.areaId !== areaId) return false;
      if (tag && !i.tags.includes(tag)) return false;
      return !q || i.search.includes(q) || i.tags.some((g) => normalizeSearch(t(`tags.${g}`)).includes(q));
    });
    if (!me) return list.map((i) => ({ ...i, km: null as number | null }));
    // Near me: closest area first; places with no known area go to the end.
    return list
      .map((i) => ({ ...i, km: i.lat != null && i.lng != null ? distanceKm(me, { lat: i.lat, lng: i.lng }) : null }))
      .sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
  }, [items, query, category, audience, areaId, tag, t, me]);

  const filtered = Boolean(query || category || audience || areaId || tag);
  const clear = () => {
    setQuery("");
    setCategory(null);
    setAudience(null);
    setAreaId(null);
    setTag(null);
  };

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("directory.search")}
        aria-label={t("directory.search")}
        className={fieldClass}
      />

      <button
        type="button"
        onClick={nearMe}
        disabled={locating}
        aria-pressed={Boolean(me)}
        className={`flex w-full items-center justify-center gap-2 rounded-full py-3 font-black transition ${
          me ? "bg-teal text-white" : "bg-teal/10 text-teal hover:bg-teal/20"
        }`}
      >
        📍 {locating ? t("directory.locating") : me ? t("directory.nearOn") : t("directory.nearMe")}
      </button>
      {locError && <p className="text-sm font-bold text-copper">{t("directory.locError")}</p>}

      {/* Category chips */}
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        <Chip active={!category} onClick={() => setCategory(null)}>
          {t("directory.all")}
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c} active={category === c} onClick={() => setCategory(category === c ? null : c)}>
            {t(`directory.cat_${c}`)}
          </Chip>
        ))}
      </div>

      {/* Who it's for */}
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {AUDIENCES.map((a) => (
          <Chip key={a} active={audience === a} onClick={() => setAudience(audience === a ? null : a)}>
            {t(`directory.aud_${a}`)}
          </Chip>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <select
          className={fieldClass}
          value={areaId ?? ""}
          onChange={(e) => setAreaId(e.target.value ? Number(e.target.value) : null)}
          aria-label={t("directory.area")}
        >
          <option value="">{t("directory.allAreas")}</option>
          {areasInUse.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          className={fieldClass}
          value={tag ?? ""}
          onChange={(e) => setTag((e.target.value || null) as Tag | null)}
          aria-label={t("directory.sports")}
        >
          <option value="">{t("directory.sports")}</option>
          {tagsInUse.map((g) => (
            <option key={g} value={g}>
              {t(`tags.${g}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between text-sm">
        <p className="font-bold text-muted" aria-live="polite">
          {t("directory.count", { count: shown.length })}
        </p>
        {filtered && (
          <button onClick={clear} className="font-bold text-teal">
            {t("directory.clear")}
          </button>
        )}
      </div>

      {shown.length === 0 ? (
        <div className="rounded-2xl bg-cream p-6 text-center">
          <p className="text-navy/70">{t("directory.empty")}</p>
          <button onClick={clear} className="mt-3 text-sm font-bold text-teal">
            {t("directory.clear")}
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((i) => {
            const ages = ageLabel(i.minAge, i.maxAge);
            return (
              <li key={i.slug} className="overflow-hidden rounded-2xl bg-cream">
                <Link href={`/club/${i.slug}`} className="flex gap-4 p-4 transition hover:bg-beige">
                  {i.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.logo} alt="" className="h-14 w-14 shrink-0 rounded-2xl bg-white object-contain" loading="lazy" />
                  ) : (
                    <span
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl ${categorySoft[i.category]}`}
                      aria-hidden
                    >
                      {placeEmoji(i.category, i.tags)}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    {(i.featured || i.verified || i.isSample) && (
                      <span className="mb-1 flex flex-wrap items-center gap-1.5">
                        {i.featured && <FeaturedBadge />}
                        {i.verified && <VerifiedBadge />}
                        {i.isSample && <SampleBadge />}
                      </span>
                    )}
                    <span className="block font-black leading-snug text-navy">{i.name}</span>
                    <span className="mt-0.5 block text-sm text-muted">
                      {t(`directory.one_${i.category}`)}
                      {i.area && ` · ${i.area}`}
                      {i.km != null && (
                        <span className="font-bold text-teal"> · {t("directory.km", { km: i.km < 1 ? "<1" : Math.round(i.km) })}</span>
                      )}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold">
                      {i.price && <span className="rounded-full bg-white px-2.5 py-1 text-navy">💰 {i.price}</span>}
                      {i.tags.slice(0, 3).map((g) => (
                        <span key={g} className="rounded-full bg-white px-2.5 py-1 text-navy/80">
                          {t(`tags.${g}`)}
                        </span>
                      ))}
                    </span>
                    <span className="mt-2 block text-xs font-bold text-copper">
                      {i.audiences.map((a) => t(`directory.aud_${a}`)).join(" · ")}
                      {ages && ` · ${ages}`}
                    </span>
                  </span>
                </Link>
                {(i.whatsapp || i.instagram || i.website) && (
                  <span className="flex border-t border-line/70 text-sm font-black">
                    {i.whatsapp && (
                      <a href={`https://wa.me/${i.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2.5 text-center text-teal hover:bg-beige">
                        {t("directory.whatsapp")}
                      </a>
                    )}
                    {i.instagram && (
                      <a href={`https://instagram.com/${i.instagram}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2.5 text-center text-navy hover:bg-beige">
                        {t("directory.instagram")}
                      </a>
                    )}
                    {i.website && (
                      <a href={i.website} target="_blank" rel="noopener noreferrer" className="flex-1 py-2.5 text-center text-navy hover:bg-beige">
                        {t("directory.website")}
                      </a>
                    )}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {(!category || category === "gym" || category === "crossfit") && (
        <a
          href="https://www.thestaxapp.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 block rounded-2xl border-2 border-dashed border-teal/40 p-5 transition hover:bg-cream"
        >
          <span className="block font-black text-navy">{t("directory.passTitle")}</span>
          <span className="mt-1 block text-sm text-muted">{t("directory.passBody")}</span>
          <span className="mt-2 block text-sm font-bold text-teal">{t("directory.passCta")}</span>
        </a>
      )}
    </div>
  );
}
