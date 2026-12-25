import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { btn } from "@/components/ui";
import type { BookingLink } from "@/lib/directory";

/** "Need to book a court?" — book through TAL3AB first, plus ready-made external booking sites. */
export async function BookingLinksBox({ links }: { links: BookingLink[] }) {
  const t = await getTranslations("booking");
  return (
    <section className="rounded-3xl border-2 border-teal/30 bg-white p-5">
      <h2 className="text-lg font-black text-navy">{t("title")}</h2>
      <p className="mt-1 text-sm text-muted">{t("bookHere")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/courts" className={btn.primary}>{t("bookCta")}</Link>
        <Link href="/bookings" className="inline-flex items-center rounded-full px-4 py-3 text-sm font-bold text-teal">{t("myBookings")}</Link>
      </div>
      {links.length > 0 && (
        <>
          <p className="mt-5 text-sm text-muted">{t("subtitle")}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2.5 text-sm font-black text-navy transition hover:bg-beige"
                >
                  {l.name}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden className="text-teal rtl:-scale-x-100">
                    <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">{t("note")}</p>
        </>
      )}
      <p className="mt-4 border-t border-line pt-3 text-sm">
        <Link href="/portal" className="font-bold text-copper">{t("ownerLink")}</Link>
      </p>
    </section>
  );
}
