"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Label, btn, fieldClass } from "@/components/ui";
import { COURT_SPORTS } from "@/lib/booking";
import { createVenue } from "./actions";

const hours = Array.from({ length: 25 }, (_, h) => h);

export function VenueForm({ areas }: { areas: { id: number; name: string }[] }) {
  const t = useTranslations();
  const o = (k: string) => t(`owner.${k}`);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [courtRows, setCourtRows] = useState([0]);

  const hourLabel = (h: number) => (h === 0 || h === 24 ? o("midnight") : h === 12 ? o("noon") : h < 12 ? `${h} ${o("am")}` : `${h - 12} ${o("pm")}`);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      const res = await createVenue(data);
      if (res.ok) router.refresh();
      else setError(o(res.error));
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="space-y-4">
        <h2 className="font-black text-navy">{o("step1")}</h2>
        <label className="block">
          <Label>{o("nameAr")}</Label>
          <input name="name_ar" required minLength={2} maxLength={120} className={fieldClass} dir="rtl" placeholder="ملاعب الشامية" />
        </label>
        <label className="block">
          <Label>{o("nameEn")}</Label>
          <input name="name_en" required minLength={2} maxLength={120} className={fieldClass} dir="ltr" placeholder="Shamiya Fields" />
        </label>
        <label className="block">
          <Label>{o("area")}</Label>
          <select name="area_id" className={fieldClass} defaultValue="">
            <option value="">—</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <Label>{o("address")}</Label>
          <input name="address" maxLength={300} className={fieldClass} />
        </label>
        <label className="block">
          <Label>{o("mapLink")}</Label>
          <input name="map_url" type="url" className={fieldClass} dir="ltr" placeholder="https://maps.google.com/..." />
        </label>
        <label className="block">
          <Label>{o("about")}</Label>
          <textarea name="description_ar" rows={2} maxLength={1000} className={fieldClass} />
        </label>
      </section>

      <section className="space-y-4">
        <h2 className="font-black text-navy">{o("step2")}</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <Label>{o("phone")}</Label>
            <input name="phone" required inputMode="tel" className={fieldClass} dir="ltr" placeholder="+965 5000 0000" />
          </label>
          <label className="block">
            <Label>{o("whatsapp")}</Label>
            <input name="whatsapp" inputMode="numeric" className={fieldClass} dir="ltr" placeholder="96550000000" />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <Label>{o("opens")}</Label>
            <select name="open_hour" defaultValue={16} className={fieldClass}>
              {hours.slice(0, 24).map((h) => (
                <option key={h} value={h}>{hourLabel(h)}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <Label>{o("closes")}</Label>
            <select name="close_hour" defaultValue={24} className={fieldClass}>
              {hours.slice(1).map((h) => (
                <option key={h} value={h}>{hourLabel(h)}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["indoor", "air_conditioned", "parking", "showers"] as const).map((f) => (
            <label key={f} className="inline-flex cursor-pointer items-center rounded-full bg-cream px-3.5 py-2 text-sm font-bold text-navy has-[:checked]:bg-navy has-[:checked]:text-white">
              <input type="checkbox" name={f} className="sr-only" />
              {o(`f_${f}`)}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-black text-navy">{o("step3")}</h2>
        <p className="text-sm text-muted">{o("courtsHint")}</p>
        {courtRows.map((key, i) => (
          <div key={key} className="grid grid-cols-[1fr_auto_auto] items-end gap-2 rounded-2xl bg-cream p-3">
            <label className="block">
              <Label>{o("courtName")}</Label>
              <input name="court_name" required={i === 0} maxLength={60} className={`${fieldClass} bg-white`} placeholder={o("courtNameEg")} />
            </label>
            <label className="block">
              <Label>{o("sport")}</Label>
              <select name="court_sport" className={`${fieldClass} bg-white`}>
                {COURT_SPORTS.map((s) => (
                  <option key={s} value={s}>{t(`tags.${s}`)}</option>
                ))}
              </select>
            </label>
            <label className="block w-24">
              <Label>{o("pricePerHour")}</Label>
              <input name="court_price" type="number" min={0} max={1000} step="0.5" required={i === 0} className={`${fieldClass} bg-white`} dir="ltr" />
            </label>
          </div>
        ))}
        {courtRows.length < 20 && (
          <button type="button" onClick={() => setCourtRows([...courtRows, Date.now()])} className="text-sm font-bold text-teal">
            + {o("addCourt")}
          </button>
        )}
      </section>

      {error && (
        <p role="alert" className="rounded-2xl bg-copper/10 p-4 text-sm font-bold text-copper">{error}</p>
      )}
      <p className="text-xs text-muted">{o("reviewNote")}</p>
      <button type="submit" disabled={pending} className={`${btn.primary} w-full`}>
        {pending ? o("sending") : o("submit")}
      </button>
    </form>
  );
}
