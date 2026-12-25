import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PhoneLogin } from "./PhoneLogin";
import { DesignHeader } from "@/components/DesignHeader";

/** Screen 02 — Sign in with email (default) or a Kuwaiti mobile number + one-time code. */
export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-white shadow-sm">
      <DesignHeader />
      <main className="flex-1 px-5 pt-6">
        <h1 className="mb-8 text-2xl font-black text-navy">{t("auth.signIn")}</h1>
        <Suspense>
          <PhoneLogin />
        </Suspense>
      </main>
    </div>
  );
}
