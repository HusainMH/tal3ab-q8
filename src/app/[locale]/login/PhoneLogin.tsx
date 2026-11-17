"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { toKuwaitE164 } from "@/lib/core/phone";
import { Label, btn, fieldClass } from "@/components/ui";

/** Step 1: type your number. Step 2: type the 6-digit code. */
export function PhoneLogin() {
  const t = useTranslations();
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/onboarding";
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const e164 = toKuwaitE164(phone);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!e164) return setError(t("auth.invalidPhone"));
    if (!isSupabaseConfigured) return setError(t("common.notConfigured"));
    setBusy(true);
    const { error } = await createClient().auth.signInWithOtp({ phone: e164 });
    setBusy(false);
    if (error) return setError(error.message);
    setStep("code");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!e164) return;
    setBusy(true);
    const { error } = await createClient().auth.verifyOtp({ phone: e164, token: code, type: "sms" });
    setBusy(false);
    if (error) return setError(t("auth.wrongCode"));
    router.replace(next);
    router.refresh();
  }

  return (
    <div>
      <h2 className="text-xl font-black text-gulf">
        {step === "phone" ? t("auth.welcomeBack") : t("auth.codeTitle")}
      </h2>
      <p className="mt-1 text-gulf/60">
        {step === "phone" ? t("auth.subtitle") : t("auth.codeSentTo", { phone: e164 ?? "" })}
      </p>

      {step === "phone" ? (
        <form onSubmit={sendCode} className="mt-8 space-y-6">
          <label className="block">
            <Label>{t("auth.phoneLabel")}</Label>
            <div dir="ltr" className={`${fieldClass} flex items-center gap-3`}>
              <span className="font-bold">+965</span>
              <input
                className="w-full bg-transparent outline-none"
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="5XXX XXXX"
                aria-label={t("auth.phoneLabel")}
              />
            </div>
          </label>
          <button className={`${btn.primary} w-full`} disabled={busy}>
            {t("auth.sendCode")}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="mt-8 space-y-6">
          <input
            dir="ltr"
            className={`${fieldClass} text-center text-2xl tracking-[0.5em]`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label={t("auth.codeTitle")}
          />
          <button className={`${btn.primary} w-full`} disabled={busy || code.length < 6}>
            {t("auth.verify")}
          </button>
        </form>
      )}

      {error && <p className="mt-4 text-sm font-bold text-sadu">{error}</p>}
      <p className="mt-8 text-sm leading-relaxed text-gulf/60">{t("auth.terms")}</p>
    </div>
  );
}
