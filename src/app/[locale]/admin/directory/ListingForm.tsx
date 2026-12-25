"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Label, btn, fieldClass } from "@/components/ui";
import { AUDIENCES, CATEGORIES, TAGS } from "@/lib/directory";
import { deleteListing, saveListing } from "./actions";

export type ListingFormValues = {
  id?: string;
  category: string;
  status: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  sports: string[];
  audiences: string[];
  min_age: number | null;
  max_age: number | null;
  area_id: number | null;
  address: string | null;
  map_url: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  website: string | null;
  hours_ar: string | null;
  hours_en: string | null;
  price_note_ar: string | null;
  price_note_en: string | null;
  verified: boolean;
  featured: boolean;
};

export const EMPTY_LISTING: ListingFormValues = {
  category: "club", status: "draft", name_ar: "", name_en: "", description_ar: null, description_en: null,
  sports: [], audiences: [], min_age: null, max_age: null, area_id: null, address: null, map_url: null,
  phone: null, whatsapp: null, instagram: null, website: null, hours_ar: null, hours_en: null,
  price_note_ar: null, price_note_en: null, verified: false, featured: false,
};

const Field = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
  <label className="block">
    <Label>{label}</Label>
    {children}
    {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
  </label>
);

const Box = ({ name, value, checked, children }: { name: string; value: string; checked: boolean; children: React.ReactNode }) => (
  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-sm font-bold text-navy has-[:checked]:bg-navy has-[:checked]:text-white">
    <input type="checkbox" name={name} value={value} defaultChecked={checked} className="sr-only" />
    {children}
  </label>
);

export function ListingForm({ initial, areas }: { initial: ListingFormValues; areas: { id: number; name: string }[] }) {
  const t = useTranslations();
  const a = (k: string) => t(`adminDir.${k}`);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const v = initial;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      const res = await saveListing(data);
      if (res.ok) {
        router.push("/admin/directory?saved=1");
        router.refresh();
      } else setError(a(res.error));
    });
  };

  const onDelete = () => {
    if (!v.id || !window.confirm(a("confirmDelete"))) return;
    start(async () => {
      const res = await deleteListing(v.id!);
      if (res.ok) {
        router.push("/admin/directory?deleted=1");
        router.refresh();
      } else setError(a("errSave"));
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {v.id && <input type="hidden" name="id" value={v.id} />}

      <section className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2">
        <h2 className="font-black text-navy sm:col-span-2">{a("basics")}</h2>
        <Field label={a("nameAr")}>
          <input name="name_ar" required minLength={2} maxLength={120} defaultValue={v.name_ar} className={fieldClass} dir="rtl" />
        </Field>
        <Field label={a("nameEn")} hint={a("nameEnHint")}>
          <input name="name_en" required minLength={2} maxLength={120} defaultValue={v.name_en} className={fieldClass} dir="ltr" />
        </Field>
        <Field label={a("category")}>
          <select name="category" defaultValue={v.category} className={fieldClass}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{t(`directory.one_${c}`)}</option>
            ))}
          </select>
        </Field>
        <Field label={a("area")}>
          <select name="area_id" defaultValue={v.area_id ?? ""} className={fieldClass}>
            <option value="">—</option>
            {areas.map((ar) => (
              <option key={ar.id} value={ar.id}>{ar.name}</option>
            ))}
          </select>
        </Field>
        <Field label={a("descAr")}>
          <textarea name="description_ar" rows={3} maxLength={2000} defaultValue={v.description_ar ?? ""} className={fieldClass} dir="rtl" />
        </Field>
        <Field label={a("descEn")}>
          <textarea name="description_en" rows={3} maxLength={2000} defaultValue={v.description_en ?? ""} className={fieldClass} dir="ltr" />
        </Field>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="font-black text-navy">{a("who")}</h2>
        <div>
          <Label>{t("directory.sports")}</Label>
          <div className="flex flex-wrap gap-2">
            {TAGS.map((g) => (
              <Box key={g} name="sports" value={g} checked={v.sports.includes(g)}>{t(`tags.${g}`)}</Box>
            ))}
          </div>
        </div>
        <div>
          <Label>{t("directory.audience")}</Label>
          <div className="flex flex-wrap gap-2">
            {AUDIENCES.map((au) => (
              <Box key={au} name="audiences" value={au} checked={v.audiences.includes(au)}>{t(`directory.aud_${au}`)}</Box>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label={a("minAge")}>
            <input name="min_age" type="number" min={0} max={99} defaultValue={v.min_age ?? ""} className={fieldClass} />
          </Field>
          <Field label={a("maxAge")}>
            <input name="max_age" type="number" min={0} max={99} defaultValue={v.max_age ?? ""} className={fieldClass} />
          </Field>
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2">
        <h2 className="font-black text-navy sm:col-span-2">{a("contactSec")}</h2>
        <Field label={t("directory.whatsapp")} hint={a("whatsappHint")}>
          <input name="whatsapp" inputMode="numeric" defaultValue={v.whatsapp ?? ""} placeholder="96512345678" className={fieldClass} dir="ltr" />
        </Field>
        <Field label={a("phone")}>
          <input name="phone" inputMode="tel" defaultValue={v.phone ?? ""} placeholder="+965 2222 3333" className={fieldClass} dir="ltr" />
        </Field>
        <Field label={t("directory.instagram")} hint={a("instagramHint")}>
          <input name="instagram" defaultValue={v.instagram ?? ""} placeholder="clubname" className={fieldClass} dir="ltr" />
        </Field>
        <Field label={t("directory.website")}>
          <input name="website" type="url" defaultValue={v.website ?? ""} placeholder="https://" className={fieldClass} dir="ltr" />
        </Field>
        <Field label={a("mapLink")}>
          <input name="map_url" type="url" defaultValue={v.map_url ?? ""} placeholder="https://maps.google.com/..." className={fieldClass} dir="ltr" />
        </Field>
        <Field label={a("address")}>
          <input name="address" maxLength={300} defaultValue={v.address ?? ""} className={fieldClass} />
        </Field>
        <Field label={a("hoursAr")}>
          <input name="hours_ar" maxLength={300} defaultValue={v.hours_ar ?? ""} className={fieldClass} dir="rtl" />
        </Field>
        <Field label={a("hoursEn")}>
          <input name="hours_en" maxLength={300} defaultValue={v.hours_en ?? ""} className={fieldClass} dir="ltr" />
        </Field>
        <Field label={a("priceAr")}>
          <input name="price_note_ar" maxLength={200} defaultValue={v.price_note_ar ?? ""} className={fieldClass} dir="rtl" />
        </Field>
        <Field label={a("priceEn")}>
          <input name="price_note_en" maxLength={200} defaultValue={v.price_note_en ?? ""} className={fieldClass} dir="ltr" />
        </Field>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="font-black text-navy">{a("show")}</h2>
        <Field label={a("status")}>
          <select name="status" defaultValue={v.status} className={fieldClass}>
            <option value="draft">{a("st_draft")}</option>
            <option value="published">{a("st_published")}</option>
            <option value="hidden">{a("st_hidden")}</option>
          </select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <Box name="verified" value="on" checked={v.verified}>✔ {t("directory.verified")}</Box>
          <Box name="featured" value="on" checked={v.featured}>★ {t("directory.featured")}</Box>
        </div>
      </section>

      {error && (
        <p role="alert" className="rounded-2xl bg-copper/10 p-4 text-sm font-bold text-copper">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={btn.primary}>
          {pending ? a("saving") : a("save")}
        </button>
        {v.id && (
          <button type="button" onClick={onDelete} disabled={pending} className="rounded-full px-5 py-3 text-sm font-black text-copper hover:bg-copper/10">
            {a("delete")}
          </button>
        )}
      </div>
    </form>
  );
}
