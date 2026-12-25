import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getStaffRole } from "@/lib/data/staff";
import { createClient } from "@/lib/supabase/server";
import { ListingForm, type ListingFormValues } from "../ListingForm";
import { AdminFrame, FORM_COLUMNS, getAreaOptions } from "../shared";

export default async function EditListingPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!(await getStaffRole()) || !/^[0-9a-f-]{36}$/.test(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase.from("listings").select(FORM_COLUMNS).eq("id", id).maybeSingle<ListingFormValues>();
  if (!data) notFound();

  const t = await getTranslations("adminDir");
  return (
    <AdminFrame title={t("editTitle")} back={{ href: "/admin/directory", label: t("backList") }}>
      <ListingForm initial={data} areas={await getAreaOptions(locale)} />
    </AdminFrame>
  );
}
