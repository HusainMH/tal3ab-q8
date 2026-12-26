"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Chip, Label, btn, fieldClass } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { AD_PLACEMENTS, type AdPlacement } from "@/lib/ads";
import { submitAd } from "./actions";

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Advertiser form: picture + title + where to send people + their phone for payment. */
export function AdForm({ userId }: { userId: string }) {
  const t = useTranslations("ads");
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [placement, setPlacement] = useState<AdPlacement>("all");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  const pick = (f: File | null) => {
    setError(null);
    if (f && !TYPES.includes(f.type)) return setError(t("errImageType"));
    if (f && f.size > MAX_BYTES) return setError(t("errImageSize"));
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const send = (form: HTMLFormElement) => {
    setError(null);
    const data = new FormData(form);
    data.set("placement", placement);
    data.delete("image");
    start(async () => {
      if (file) {
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        const path = `${userId}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await createClient().storage.from("ads").upload(path, file, { contentType: file.type });
        if (upErr) {
          console.error("[ads] upload:", upErr.message);
          return setError(t("errUpload"));
        }
        data.set("image_path", path);
      }
      const res = await submitAd(data);
      if (!res.ok) return setError(t(res.error));
      setDone(true);
      router.refresh();
    });
  };

  if (done) {
    return (
      <div className="rounded-3xl bg-teal/10 p-6 text-center">
        <p className="text-2xl">✅</p>
        <h3 className="mt-2 text-lg font-black text-navy">{t("sentTitle")}</h3>
        <p className="mt-2 text-sm text-navy">{t("sentBody")}</p>
        <button onClick={() => { setDone(false); setFile(null); setPreview(null); }} className="mt-4 text-sm font-bold text-teal">
          {t("sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send(e.currentTarget);
      }}
      className="space-y-4"
    >
      <label className="block">
        <Label>{t("image")}</Label>
        <input
          name="image"
          type="file"
          accept={TYPES.join(",")}
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-navy file:me-3 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:text-sm file:font-bold file:text-cream"
        />
        <span className="mt-1 block text-xs text-muted">{t("imageHint")}</span>
      </label>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="aspect-[16/7] w-full rounded-2xl object-cover" />
      )}
      <label className="block">
        <Label>{t("title")}</Label>
        <input name="title" required minLength={2} maxLength={80} placeholder={t("titleEg")} className={fieldClass} />
      </label>
      <label className="block">
        <Label>{t("body")}</Label>
        <input name="body" maxLength={160} placeholder={t("bodyEg")} className={fieldClass} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <Label>{t("link")}</Label>
          <input name="link_url" type="url" dir="ltr" placeholder="https://instagram.com/…" className={fieldClass} />
        </label>
        <label className="block">
          <Label>{t("adWhatsapp")}</Label>
          <input name="whatsapp" inputMode="tel" dir="ltr" placeholder="965 5000 0000" className={fieldClass} />
        </label>
      </div>
      <div>
        <Label>{t("where")}</Label>
        <div className="flex flex-wrap gap-2">
          {AD_PLACEMENTS.map((p) => (
            <Chip key={p} active={placement === p} onClick={() => setPlacement(p)}>
              {t(`pl_${p}`)}
            </Chip>
          ))}
        </div>
      </div>
      <div className="space-y-4 rounded-2xl bg-cream p-4">
        <label className="block">
          <Label>{t("yourPhone")}</Label>
          <input name="contact_phone" required inputMode="tel" dir="ltr" placeholder="+965 5000 0000" className={`${fieldClass} bg-white`} />
        </label>
        <label className="block">
          <Label>{t("notes")}</Label>
          <textarea name="notes" maxLength={500} rows={2} placeholder={t("notesEg")} className={`${fieldClass} bg-white`} />
        </label>
        <p className="text-xs text-muted">{t("privateNote")}</p>
      </div>
      {error && <p role="alert" className="rounded-2xl bg-copper/10 p-4 text-sm font-bold text-copper">{error}</p>}
      <button disabled={pending} className={`${btn.primary} w-full`}>
        {pending ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
