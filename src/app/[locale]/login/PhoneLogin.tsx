"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";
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

  async function google() {
    setError(null);
    if (!isSupabaseConfigured) return setError(t("common.notConfigured"));
    setBusy(true);
    // Ask Supabase first whether Google is switched on, so nobody lands on an error page.
    try {
      const res = await fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseAnonKey } });
      const settings = (await res.json()) as { external?: { google?: boolean } };
      if (!settings.external?.google) {
        setBusy(false);
        return setError(t("auth.googleNotReady"));
      }
    } catch {
      /* if the check fails, just try */
    }
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(`/${locale}${next}`)}`,
      },
    });
    if (error) {
      setBusy(false);
      console.error("[auth] google:", error.message);
      setError(t("auth.sendFailed"));
    }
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
          <button
            type="button"
            onClick={google}
            disabled={busy}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border-2 border-line bg-white py-3.5 font-black text-navy transition hover:bg-cream disabled:opacity-60"
          >
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
              <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
            </svg>
            {t("auth.withGoogle")}
          </button>
          <div className="my-5 flex items-center gap-3 text-xs font-bold text-muted">
            <span className="h-px flex-1 bg-line" />
            {t("auth.or")}
            <span className="h-px flex-1 bg-line" />
          </div>

          <div role="tablist" className="grid grid-cols-2 rounded-full bg-cream p-1">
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
