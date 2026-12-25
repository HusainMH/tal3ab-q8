import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { InfoRow, SampleNote, btn } from "@/components/ui";
import { FeaturedBadge, SampleBadge, VerifiedBadge } from "@/components/directory/ListingBits";
import { getListing } from "@/lib/data/directory";
import { categoryColour } from "@/lib/directory";
import { ltr } from "@/lib/format";

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const listing = await getListing(slug, locale);
  return listing ? { title: `${listing.name} — TAL3AB Q8`, description: listing.description ?? undefined } : {};
}

/** One club / academy / coach — details and ways to contact them. Open to guests. */
export default async function ClubPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const listing = await getListing(slug, locale);
  if (!listing) notFound();
  const t = await getTranslations();

  const ages =
    listing.minAge != null && listing.maxAge != null
      ? t("directory.agesRange", { range: ltr(`${listing.minAge}–${listing.maxAge}`) })
      : listing.minAge != null
        ? t("directory.agesFrom", { min: listing.minAge })
        : listing.maxAge != null
          ? t("directory.agesTo", { max: listing.maxAge })
          : null;

  const contacts = [
    listing.whatsapp && { key: "whatsapp", href: `https://wa.me/${listing.whatsapp}`, primary: true },
    listing.phone && { key: "call", href: `tel:${listing.phone.replace(/\s/g, "")}` },
    listing.instagram && { key: "instagram", href: `https://instagram.com/${listing.instagram}` },
    listing.website && { key: "website", href: listing.website },
    listing.mapUrl && { key: "map", href: listing.mapUrl },
  ].filter(Boolean) as { key: string; href: string; primary?: boolean }[];

  return (
    <div className="space-y-5">
      <Link href="/directory" className="text-sm font-bold text-teal">
        {locale === "ar" ? "→" : "←"} {t("directory.back")}
      </Link>

      {listing.isSample && <SampleNote text={t("directory.sampleNote")} />}

      {/* Header card */}
      <section className="overflow-hidden rounded-3xl bg-navy text-white">
        <div className={`h-2 ${categoryColour[listing.category]}`} aria-hidden />
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {listing.featured && <FeaturedBadge />}
            {listing.verified && <VerifiedBadge />}
            {listing.isSample && <SampleBadge />}
          </div>
          <h1 className="mt-3 text-2xl font-black leading-snug">{listing.name}</h1>
          <p className="mt-2 text-sm text-mist">
            {t(`directory.one_${listing.category}`)}
            {listing.area && ` | ${listing.area}`}
          </p>
        </div>
      </section>

      {listing.description && (
        <section>
          <h2 className="mb-2 font-black text-copper">{t("directory.about")}</h2>
          <p className="leading-8 text-navy">{listing.description}</p>
        </section>
      )}

      <section>
        <h2 className="font-black text-copper">{t("directory.details")}</h2>
        {listing.tags.length > 0 && (
          <InfoRow label={t("directory.sports")}>{listing.tags.map((g) => t(`tags.${g}`)).join(" · ")}</InfoRow>
        )}
        {listing.audiences.length > 0 && (
          <InfoRow label={t("directory.audience")}>
            {listing.audiences.map((a) => t(`directory.aud_${a}`)).join(" · ")}
          </InfoRow>
        )}
        {ages && <InfoRow label={t("directory.ages")}>{ages}</InfoRow>}
        {listing.hours && <InfoRow label={t("directory.hours")}>{listing.hours}</InfoRow>}
        {listing.priceNote && <InfoRow label={t("directory.prices")}>{listing.priceNote}</InfoRow>}
        {(listing.area || listing.address) && (
          <InfoRow label={t("directory.area")}>{[listing.area, listing.address].filter(Boolean).join(" — ")}</InfoRow>
        )}
      </section>

      <section className="rounded-2xl bg-cream p-5">
        <h2 className="mb-3 font-black text-navy">{t("directory.contact")}</h2>
        {contacts.length === 0 ? (
          <p className="text-sm text-muted">{t("directory.noContact")}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {contacts.map((c) => (
              <a
                key={c.key}
                href={c.href}
                target={c.key === "call" ? undefined : "_blank"}
                rel="noopener noreferrer"
                className={c.primary ? btn.primary : btn.dark}
              >
                {t(`directory.${c.key}`)}
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
