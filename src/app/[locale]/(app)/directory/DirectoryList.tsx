"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Chip, fieldClass } from "@/components/ui";
import { FeaturedBadge, SampleBadge, VerifiedBadge, useAgeLabel } from "@/components/directory/ListingBits";
import { AUDIENCES, CATEGORIES, categoryColour, normalizeSearch, type Audience, type Category, type ListingCard, type Tag } from "@/lib/directory";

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

  // Only offer sports and areas that actually appear in the listings.
  const tagsInUse = useMemo(() => [...new Set(items.flatMap((i) => i.tags))], [items]);
  const areasInUse = useMemo(() => areas.filter((a) => items.some((i) => i.areaId === a.id)), [areas, items]);

  const shown = useMemo(() => {
    const q = normalizeSearch(query);
    return items.filter((i) => {
      if (category && i.category !== category) return false;
      if (audience && !i.audiences.includes(audience)) return false;
      if (areaId && i.areaId !== areaId) return false;
      if (tag && !i.tags.includes(tag)) return false;
      return !q || i.search.includes(q) || i.tags.some((g) => normalizeSearch(t(`tags.${g}`)).includes(q));
    });
  }, [items, query, category, audience, areaId, tag, t]);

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
              <li key={i.slug}>
                <Link
                  href={`/club/${i.slug}`}
                  className="flex gap-4 rounded-2xl bg-cream p-5 transition hover:bg-beige"
                >
                  <span className={`w-1.5 shrink-0 self-stretch rounded-full ${categoryColour[i.category]}`} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      {i.featured && <FeaturedBadge />}
                      {i.verified && <VerifiedBadge />}
                      {i.isSample && <SampleBadge />}
                    </span>
                    <span className="mt-1.5 block font-black text-navy">{i.name}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {t(`directory.one_${i.category}`)}
                      {i.area && ` | ${i.area}`}
                    </span>
                    {i.tags.length > 0 && (
                      <span className="mt-2 block text-sm text-navy">
                        {i.tags.slice(0, 4).map((g) => t(`tags.${g}`)).join(" · ")}
                      </span>
                    )}
                    <span className="mt-2 block text-xs font-bold text-copper">
                      {i.audiences.map((a) => t(`directory.aud_${a}`)).join(" · ")}
                      {ages && ` | ${ages}`}
                    </span>
                  </span>
                </Link>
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
