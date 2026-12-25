import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getStaffRole } from "@/lib/data/staff";
import { EMPTY_LISTING, ListingForm } from "../ListingForm";
import { AdminFrame, getAreaOptions } from "../shared";

export default async function NewListingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!(await getStaffRole())) notFound();
  const t = await getTranslations("adminDir");
  return (
    <AdminFrame title={t("add")} back={{ href: "/admin/directory", label: t("backList") }}>
      <ListingForm initial={EMPTY_LISTING} areas={await getAreaOptions(locale)} />
    </AdminFrame>
  );
}
