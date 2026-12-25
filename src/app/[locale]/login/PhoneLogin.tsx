"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { toKuwaitE164 } from "@/lib/core/phone";
import { Label, btn, fieldClass } from "@/components/ui";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Log in with email (default) or a Kuwaiti mobile number.
 * Step 1: type your email / number. Step 2: type the code we sent
 * (with email you can also just tap the link in the message).
 */
export function PhoneLogin() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/onboarding";
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [step, setStep] = useState<"enter" | "code">("enter");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(params.get("error") === "link" ? t("auth.linkExpired") : null);
  const [busy, setBusy] = useState(false);

  const e164 = toKuwaitE164(phone);
  const cleanEmail = email.trim().toLowerCase();
  const sentTo = method === "email" ? cleanEmail : e164 ?? "";

  function friendly(message: string) {
    if (/rate limit|security purposes/i.test(message)) return t("auth.tooFast");
    if (/not authorized/i.test(message)) return t("auth.emailNotReady");
    if (/phone.*(disabled|provider)|unsupported phone/i.test(message)) return t("auth.phoneNotReady");
    if (/invalid/i.test(message)) return method === "email" ? t("auth.invalidEmail") : t("auth.invalidPhone");
    return t("auth.sendFailed");
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (method === "email" && !EMAIL_RE.test(cleanEmail)) return setError(t("auth.invalidEmail"));
    if (method === "phone" && !e164) return setError(t("auth.invalidPhone"));
    if (!isSupabaseConfigured) return setError(t("common.notConfigured"));
    setBusy(true);
    const supabase = createClient();
    const { error } =
      method === "email"
        ? await supabase.auth.signInWithOtp({
            email: cleanEmail,
            options: {
              emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(`/${locale}${next}`)}`,
            },
          })
        : await supabase.auth.signInWithOtp({ phone: e164! });
    setBusy(false);
    if (error) {
      console.error("[auth] send:", error.message);
      return setError(friendly(error.message));
    }
    setCode("");
    setStep("code");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const { error } =
      method === "email"
        ? await supabase.auth.verifyOtp({ email: cleanEmail, token: code.trim(), type: "email" })
        : await supabase.auth.verifyOtp({ phone: e164!, token: code.trim(), type: "sms" });
    setBusy(false);
    if (error) return setError(t("auth.wrongCode"));
    router.replace(next);
    router.refresh();
  }

  const switchTo = (m: "email" | "phone") => {
    setMethod(m);
    setStep("enter");
    setError(null);
  };

  return (
    <div>
      <h2 className="text-xl font-black text-navy">{step === "enter" ? t("auth.welcomeBack") : t("auth.codeTitle")}</h2>
      <p className="mt-1 text-muted">
        {step === "enter" ? t("auth.subtitle") : t(method === "email" ? "auth.emailSentTo" : "auth.codeSentTo", { phone: sentTo })}
      </p>

      {step === "enter" ? (
        <>
          <div role="tablist" className="mt-6 grid grid-cols-2 rounded-full bg-cream p-1">
            {(["email", "phone"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={method === m}
                onClick={() => switchTo(m)}
                className={`rounded-full py-2.5 text-sm font-black transition ${method === m ? "bg-navy text-cream" : "text-navy"}`}
              >
                {t(m === "email" ? "auth.byEmail" : "auth.byPhone")}
              </button>
            ))}
          </div>

          <form onSubmit={sendCode} className="mt-6 space-y-6">
            {method === "email" ? (
              <label className="block">
                <Label>{t("auth.emailLabel")}</Label>
                <input
                  dir="ltr"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className={fieldClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </label>
            ) : (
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
            )}
            <button className={`${btn.primary} w-full`} disabled={busy}>
              {busy ? t("auth.sending") : t("auth.sendCode")}
            </button>
          </form>
        </>
      ) : (
        <form onSubmit={verify} className="mt-8 space-y-6">
          <input
            dir="ltr"
            className={`${fieldClass} text-center text-2xl tracking-[0.4em]`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={8}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            aria-label={t("auth.codeTitle")}
          />
          <button className={`${btn.primary} w-full`} disabled={busy || code.length < 6}>
            {t("auth.verify")}
          </button>
          {method === "email" && <p className="text-sm text-muted">{t("auth.orTapLink")}</p>}
          <button type="button" onClick={() => switchTo(method)} className="text-sm font-bold text-teal">
            {t("auth.changeOrResend")}
          </button>
        </form>
      )}

      {error && <p role="alert" className="mt-4 text-sm font-bold text-copper">{error}</p>}
      <p className="mt-8 text-sm leading-relaxed text-muted">{t("auth.terms")}</p>
    </div>
  );
}
