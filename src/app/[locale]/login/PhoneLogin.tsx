"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { toKuwaitE164 } from "@/lib/core/phone";

/** Step 1: type your number. Step 2: type the 6-digit code. */
export function PhoneLogin() {
  const t = useTranslations();
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/home";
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

  const input =
    "w-full rounded-xl border-2 border-sand bg-pearl px-4 py-3 text-lg text-ink outline-none focus:border-turquoise";
  const button =
    "w-full rounded-full bg-sadu py-3 text-lg font-bold text-pearl disabled:opacity-60";

  return (
    <div className="w-full rounded-3xl bg-pearl p-6 shadow-xl">
      {step === "phone" ? (
        <form onSubmit={sendCode} className="space-y-4">
          <h1 className="text-xl font-black text-gulf">{t("auth.loginTitle")}</h1>
          <label className="block space-y-1">
            <span className="text-sm font-bold text-gulf">{t("auth.phoneLabel")}</span>
            <div dir="ltr" className="flex items-center gap-2">
              <span className="rounded-xl bg-sand-light px-3 py-3 font-bold text-gulf">+965</span>
              <input
                className={input}
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="5XXXXXXX"
              />
            </div>
            <span className="text-xs text-ink/60">{t("auth.phoneHint")}</span>
          </label>
          <button className={button} disabled={busy}>
            {t("auth.sendCode")}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          <h1 className="text-xl font-black text-gulf">{t("auth.codeTitle")}</h1>
          <p className="text-sm text-ink/70">
            {t("auth.codeSentTo", { phone: e164 ?? "" })}
          </p>
          <input
            dir="ltr"
            className={`${input} text-center tracking-[0.5em]`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button className={button} disabled={busy || code.length < 6}>
            {t("auth.verify")}
          </button>
        </form>
      )}
      {error && <p className="mt-3 text-sm font-bold text-sadu">{error}</p>}
    </div>
  );
}
