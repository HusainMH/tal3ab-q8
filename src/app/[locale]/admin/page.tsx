import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Wordmark } from "@/components/brand/StarLogo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/** Your team's control room: licences (V1), reports (S2), no-show disputes (R4). */
export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Only profiles with role = 'admin' may enter.
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("is_admin");
    if (!data) notFound();
  }

  const t = await getTranslations("admin");
  const cards = [t("licences"), t("reports"), t("disputes")];
  return (
    <div className="min-h-dvh">
      <header className="bg-ink px-6 py-4">
        <Wordmark dark size={20} />
      </header>
      <main className="mx-auto max-w-5xl p-6">
        <h1 className="mb-6 text-3xl font-black text-navy">{t("title")}</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((c) => (
            <div key={c} className="rounded-2xl border-t-4 border-navy bg-white p-6 shadow-sm">
              <h2 className="font-bold text-navy">{c}</h2>
              <p dir="ltr" className="mt-2 text-sm text-navy/50">week 11–12</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
