import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Avatar, Badge, ScreenTitle } from "@/components/ui";
import { getMyProfile } from "@/lib/data/profile";
import { LogoutButton } from "./LogoutButton";

/** Screen 10 — My account: who I am, and shortcuts to everything I can do. */
export default async function MePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const me = await getMyProfile(locale);
  if (!me) redirect(`/${locale}/login?next=/me`);

  const name = me.fullName ?? t("me.noName");
  const initials = (me.fullName ?? "؟").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("");
  const staff = me.role === "admin" || me.role === "moderator";

  const links: { href: string; label: string; sub: string; tone?: string }[] = [
    ...(staff ? [{ href: "/admin", label: t("me.adminPanel"), sub: t("me.adminPanelSub"), tone: "bg-navy text-cream" }] : []),
    { href: "/bookings", label: t("booking.myBookings"), sub: t("me.bookingsSub") },
    { href: "/advertise", label: t("me.myAds"), sub: t("me.myAdsSub") },
    { href: "/portal", label: t("me.venueOwner"), sub: t("me.venueOwnerSub") },
    { href: "/onboarding?edit=1", label: t("me.edit"), sub: t("me.editSub") },
  ];

  return (
    <div>
      <ScreenTitle>{t("me.title")}</ScreenTitle>
      <div className="flex items-center gap-4">
        <Avatar text={initials} size="lg" />
        <div className="min-w-0">
          <p className="text-xl font-black text-navy">
            <bdi>{name}</bdi>
          </p>
          {me.email && (
            <p className="truncate text-sm text-muted" dir="ltr">
              {me.email}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {staff && <Badge tone="navy">{t(me.role === "admin" ? "me.roleAdmin" : "me.roleModerator")}</Badge>}
        {me.role === "venue_owner" && <Badge tone="beige">{t("me.roleOwner")}</Badge>}
        {me.areaName && <Badge tone="beige">📍 {me.areaName}</Badge>}
        {me.sports.map((s) => (
          <Badge key={s.sport} tone="copper">
            {t(`sports.${s.sport}`)} · {t(`levels.${s.level}`)}
          </Badge>
        ))}
      </div>

      {!me.fullName && (
        <Link href="/onboarding?edit=1" className="mt-5 block rounded-2xl bg-peach/30 p-4 text-sm font-bold text-copper">
          {t("me.completeProfile")}
        </Link>
      )}

      <ul className="mt-6 space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={`block rounded-2xl p-4 transition hover:brightness-95 ${l.tone ?? "bg-cream text-navy"}`}>
              <span className="block font-black">{l.label}</span>
              <span className={`mt-0.5 block text-sm ${l.tone ? "text-cream/75" : "text-muted"}`}>{l.sub}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <LogoutButton />
      </div>
    </div>
  );
}
