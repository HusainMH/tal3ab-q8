import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { PhoneLogin } from "./PhoneLogin";
import { Wordmark } from "@/components/brand/StarLogo";
import { SaduBorder } from "@/components/brand/SaduBorder";

/** PRD A1: sign up with a Kuwaiti mobile number + one-time code. */
export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <main className="flex min-h-dvh flex-col bg-gulf">
      <SaduBorder />
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-8 px-4">
        <Wordmark dark size={26} />
        <Suspense>
          <PhoneLogin />
        </Suspense>
      </div>
    </main>
  );
}
