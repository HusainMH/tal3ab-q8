"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Chip, Label, StickyAction, btn, fieldClass } from "@/components/ui";
import { SPORTS, type Sport } from "@/lib/core/types";
import type { Level } from "@/lib/data/profile";
import { saveProfile } from "./actions";

type Initial = {
  fullName: string;
  areaId: number | null;
  gender: "male" | "female" | null;
  sports: Sport[];
  level: Level;
};

export function OnboardingForm({
  areas,
  initial,
  next,
}: {
  areas: { id: number; name: string }[];
  initial: Initial;
  next: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [name, setName] = useState(initial.fullName);
  const [picked, setPicked] = useState<Sport[]>(initial.sports);
  const [areaId, setAreaId] = useState<number | null>(initial.areaId);
  const [gender, setGender] = useState(initial.gender);
  const [level, setLevel] = useState<Level>(initial.level);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const toggle = (s: Sport) => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) return setError(t("onboarding.errName"));
    if (picked.length === 0) return setError(t("onboarding.pickOne"));
    start(async () => {
      const res = await saveProfile({ fullName: name, areaId, gender, sports: picked, level });
      if (!res.ok) return setError(t(`onboarding.${res.error}`));
      router.push(next);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6 pb-24">
      <label className="block">
        <Label>{t("onboarding.name")}</Label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          autoComplete="name"
          placeholder={t("onboarding.nameEg")}
          className={fieldClass}
        />
      </label>

      <div>
        <Label>{t("onboarding.gender")}</Label>
        <div className="flex gap-2">
          {(["male", "female"] as const).map((g) => (
            <Chip key={g} active={gender === g} onClick={() => setGender(gender === g ? null : g)}>
              {t(`onboarding.g_${g}`)}
            </Chip>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted">{t("onboarding.genderWhy")}</p>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-black text-navy">{t("onboarding.chooseSports")}</h2>
        <div className="grid grid-cols-2 gap-3">
          {SPORTS.map((s) => {
            const on = picked.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s)}
                className={`h-20 rounded-2xl px-4 text-start text-base font-black transition ${
                  on ? "bg-navy text-cream" : "bg-cream text-navy hover:bg-beige"
                }`}
              >
                {t(`sports.${s}`)}
              </button>
            );
          })}
        </div>
      </section>

      <div>
        <Label>{t("onboarding.area")}</Label>
        <select
          className={fieldClass}
          value={areaId ?? ""}
          onChange={(e) => setAreaId(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">{t("onboarding.areaNone")}</option>
          {areas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label>{t("onboarding.level")}</Label>
        <select className={fieldClass} value={level} onChange={(e) => setLevel(e.target.value as Level)}>
          {(["beginner", "intermediate", "advanced"] as const).map((l) => (
            <option key={l} value={l}>
              {t(`levels.${l}`)}
            </option>
          ))}
        </select>
      </div>

      {error && <p role="alert" className="rounded-2xl bg-copper/10 p-4 text-sm font-bold text-copper">{error}</p>}

      <StickyAction>
        <button type="submit" disabled={pending} className={`${btn.primary} w-full`}>
          {pending ? t("onboarding.saving") : t("onboarding.continue")}
        </button>
      </StickyAction>
    </form>
  );
}
