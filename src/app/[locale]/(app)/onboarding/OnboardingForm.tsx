"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Label, StickyAction, btn, fieldClass } from "@/components/ui";
import { SPORTS, type Sport } from "@/lib/core/types";

export function OnboardingForm({ areas }: { areas: string[] }) {
  const t = useTranslations();
  const router = useRouter();
  const [picked, setPicked] = useState<Sport[]>(["football", "padel"]);
  const [area, setArea] = useState(areas[0]);
  const [level, setLevel] = useState("intermediate");
  const [error, setError] = useState(false);

  const toggle = (s: Sport) =>
    setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (picked.length === 0) return setError(true);
    // Weeks 1–2: save to Supabase `profiles` + `sport_levels`.
    router.push("/home");
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section>
        <h2 className="mb-3 text-lg font-black text-gulf">{t("onboarding.chooseSports")}</h2>
        <div className="grid grid-cols-2 gap-3">
          {SPORTS.map((s) => {
            const on = picked.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  toggle(s);
                  setError(false);
                }}
                className={`h-24 rounded-2xl px-4 text-start text-base font-black transition ${
                  on ? "bg-gulf text-pearl" : "bg-pearl text-gulf hover:bg-sand-light"
                }`}
              >
                {t(`sports.${s}`)}
              </button>
            );
          })}
        </div>
        {error && <p className="mt-2 text-sm font-bold text-sadu">{t("onboarding.pickOne")}</p>}
      </section>

      <div>
        <Label>{t("onboarding.area")}</Label>
        <select className={fieldClass} value={area} onChange={(e) => setArea(e.target.value)}>
          {areas.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </div>

      <div>
        <Label>{t("onboarding.level")}</Label>
        <select className={fieldClass} value={level} onChange={(e) => setLevel(e.target.value)}>
          {(["beginner", "intermediate", "advanced"] as const).map((l) => (
            <option key={l} value={l}>
              {t(`levels.${l}`)}
            </option>
          ))}
        </select>
        {picked.includes("padel") && <p className="mt-2 text-xs text-gulf/60">{t("onboarding.padelQuiz")}</p>}
      </div>

      <StickyAction>
        <button type="submit" className={`${btn.primary} w-full`}>
          {t("onboarding.continue")}
        </button>
      </StickyAction>
    </form>
  );
}
