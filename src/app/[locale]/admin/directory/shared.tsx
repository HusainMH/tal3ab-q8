import "server-only";
import { Wordmark } from "@/components/brand/StarLogo";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

/** Dark top bar used on the team (admin) pages. */
export function AdminFrame({ title, back, children }: { title: string; back?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-navbar">
      <header className="bg-ink px-6 py-4">
        <Wordmark dark size={20} />
      </header>
      <main className="mx-auto max-w-4xl p-6">
        {back && (
          <Link href={back.href} className="mb-3 inline-block text-sm font-bold text-teal">
            {back.label}
          </Link>
        )}
        <h1 className="mb-6 text-3xl font-black text-navy">{title}</h1>
        {children}
      </main>
    </div>
  );
}

export async function getAreaOptions(locale: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("areas")
    .select("id, name_ar, name_en")
    .order("id")
    .returns<{ id: number; name_ar: string; name_en: string }[]>();
  return (data ?? []).map((a) => ({ id: a.id, name: locale === "ar" ? a.name_ar : a.name_en }));
}

export const FORM_COLUMNS =
  "id, category, status, name_ar, name_en, description_ar, description_en, sports, audiences, min_age, max_age, area_id, address, map_url, phone, whatsapp, instagram, website, hours_ar, hours_en, price_note_ar, price_note_en, verified, featured";
