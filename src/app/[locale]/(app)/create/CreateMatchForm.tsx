"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Label, StickyAction, btn, fieldClass } from "@/components/ui";
import { formatKwd } from "@/lib/core/money";

type VenueOption = { id: string; sport: string; name: string };

const FORMATS = {
  football: ["5v5", "6v6", "7v7", "11v11"],
  padel: ["2v2"],
} as const;
type MatchSport = keyof typeof FORMATS;

export function CreateMatchForm({ venues }: { venues: VenueOption[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const [sport, setSport] = useState<MatchSport>("football");
  const [format, setFormat] = useState<string>("5v5");
  // "book" = pick a court on TAL3AB · "booked" = the organiser already booked one elsewhere
  const [courtMode, setCourtMode] = useState<"book" | "booked">("book");
  const [venue, setVenue] = useState("");
  const [place, setPlace] = useState("");
  const [mapLink, setMapLink] = useState("");
  const [when, setWhen] = useState("");
  const [spots, setSpots] = useState(2);
  const [price, setPrice] = useState(3.5);
  const [visibility, setVisibility] = useState("public");
  const [womenOnly, setWomenOnly] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changeSport = (s: MatchSport) => {
    setSport(s);
    setFormat(FORMATS[s][0]);
    setVenue("");
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (courtMode === "book" && !venue) return setError(t("create.errVenue"));
    if (courtMode === "booked" && !place.trim()) return setError(t("create.errPlace"));
    if (courtMode === "booked" && mapLink.trim() && !/^https:\/\/\S+$/.test(mapLink.trim()))
      return setError(t("create.errMapLink"));
    if (!when || new Date(when).getTime() < Date.now()) return setError(t("create.errDate"));
    if (spots < 1) return setError(t("create.errSpots"));
    if (price < 0) return setError(t("create.errPrice"));
    // Weeks 3–4: save to Supabase `matches` (the database already enforces the rules).
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-3xl bg-beige p-6 text-center">
        <p className="text-xl font-black text-navy">{t("create.doneTitle")}</p>
        <p className="mt-2 text-sm text-navy/70">{t("create.doneBody")}</p>
        <button onClick={() => setDone(false)} className={`${btn.small} mt-4`}>
          {t("common.back")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <Label>{t("create.sport")}</Label>
        <select className={fieldClass} value={sport} onChange={(e) => changeSport(e.target.value as MatchSport)}>
          <option value="football">{t("sports.football")}</option>
          <option value="padel">{t("sports.padel")}</option>
        </select>
      </div>
      <div>
        <Label>{t("create.format")}</Label>
        <select className={fieldClass} value={format} onChange={(e) => setFormat(e.target.value)}>
          {FORMATS[sport].map((f) => (
            <option key={f} value={f}>
              {f.replace("v", "×")}
            </option>
          ))}
        </select>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-navy">{t("create.court")}</legend>
        <div className="grid grid-cols-2 gap-2 rounded-full bg-cream p-1" role="radiogroup">
          {(["book", "booked"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={courtMode === m}
              onClick={() => setCourtMode(m)}
              className={`rounded-full py-2.5 text-sm font-black transition ${
                courtMode === m ? "bg-navy text-white shadow-sm" : "text-muted"
              }`}
            >
              {t(m === "book" ? "create.courtBook" : "create.courtBooked")}
            </button>
          ))}
        </div>
      </fieldset>

      {courtMode === "book" ? (
        <div>
          <Label>{t("create.venue")}</Label>
          <select className={fieldClass} value={venue} onChange={(e) => setVenue(e.target.value)}>
            <option value="">{t("create.selectVenue")}</option>
            {venues
              .filter((v) => v.sport === sport)
              .map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
          </select>
        </div>
      ) : (
        <>
          <div>
            <Label>{t("create.bookedPlace")}</Label>
            <input
              className={fieldClass}
              value={place}
              maxLength={120}
              placeholder={t("create.bookedPlaceHint")}
              onChange={(e) => setPlace(e.target.value)}
            />
          </div>
          <div>
            <Label>{t("create.mapLink")}</Label>
            <input
              type="url"
              dir="ltr"
              className={fieldClass}
              value={mapLink}
              placeholder="https://maps.app.goo.gl/…"
              onChange={(e) => setMapLink(e.target.value)}
            />
          </div>
        </>
      )}
      <div>
        <Label>{t("create.dateTime")}</Label>
        <input type="datetime-local" className={fieldClass} value={when} onChange={(e) => setWhen(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>{t("create.openSpots")}</Label>
          <input
            type="number"
            min={1}
            max={21}
            className={fieldClass}
            value={spots}
            onChange={(e) => setSpots(Number(e.target.value))}
          />
        </div>
        <div>
          <Label>{t("create.price")}</Label>
          <input
            type="number"
            min={0}
            step={0.25}
            className={fieldClass}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
          />
        </div>
      </div>
      <div>
        <Label>{t("create.visibility")}</Label>
        <select className={fieldClass} value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          <option value="public">{t("create.public")}</option>
          <option value="friends">{t("create.friends")}</option>
          <option value="link">{t("create.link")}</option>
        </select>
      </div>
      <label className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3.5 text-navy">
        <input
          type="checkbox"
          checked={womenOnly}
          onChange={(e) => setWomenOnly(e.target.checked)}
          className="h-5 w-5 accent-teal"
        />
        {t("common.womenOnly")}
      </label>

      <p className="text-sm text-navy/70">
        {t("create.summary", { spots, price: formatKwd(price || 0, locale) })}
      </p>
      {error && <p className="text-sm font-bold text-copper">{error}</p>}

      <StickyAction>
        <button type="submit" className={`${btn.primary} w-full`}>
          {t("create.publish")}
        </button>
      </StickyAction>
    </form>
  );
}
