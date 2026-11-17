import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PhoneLogin } from "./PhoneLogin";
import { Wordmark } from "@/components/brand/StarLogo";
import { SaduBorder } from "@/components/brand/SaduBorder";
import { LanguageSwitch } from "@/components/LanguageSwitch";

/** Screen 02 — Sign in with a Kuwaiti mobile number + one-time code (PRD A1). */
export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-white shadow-sm">
      <header className="overflow-hidden rounded-b-3xl bg-gulf text-pearl">
        <SaduBorder />
        <div className="flex items-start justify-between px-5 pb-6 pt-4">
          <div className="space-y-1">
            <Wordmark dark size={22} />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pearl/70">{t("brand.tagline")}</p>
          </div>
          <LanguageSwitch />
        </div>
      </header>
      <main className="flex-1 px-5 pt-6">
        <h1 className="mb-8 text-2xl font-black text-gulf">{t("auth.signIn")}</h1>
        <Suspense>
          <PhoneLogin />
        </Suspense>
      </main>
    </div>
  );
}
