"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { DesignHeader } from "./DesignHeader";
import { SiteFooter } from "./SiteFooter";

/** Bottom tabs: Explore · Play · Forum · My bookings · Me (only screens with real data). */
const tabs = [
  { key: "explore", href: "/home", match: ["/home", "/directory", "/club"], icon: IconCompass },
  { key: "play", href: "/play", match: ["/play", "/courts", "/venue"], icon: IconBall },
  { key: "forum", href: "/forum", match: ["/forum"], icon: IconChat },
  { key: "bookings", href: "/bookings", match: ["/bookings"], icon: IconCalendar },
  { key: "me", href: "/me", match: ["/me", "/onboarding", "/advertise"], icon: IconPerson },
] as const;

export function AppShell({ children, isStaff = false }: { children: React.ReactNode; isStaff?: boolean }) {
  const t = useTranslations();
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-white shadow-sm">
      <DesignHeader isStaff={isStaff} />

      <main className="flex-1 px-5 pb-28 pt-6">
        {children}
        <SiteFooter />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-xl px-3 pb-3">
        <ul className="grid grid-cols-5 rounded-2xl bg-navbar shadow-sm">
          {tabs.map((tab) => {
            const active = tab.match.some((p) => pathname === p || pathname.startsWith(p + "/"));
            const Icon = tab.icon;
            return (
              <li key={tab.key}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold ${
                    active ? "text-teal" : "text-muted"
                  }`}
                >
                  <Icon />
                  {t(`nav.${tab.key}`)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

const svg = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
function IconCompass() {
  return (<svg {...svg}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></svg>);
}
function IconBall() {
  return (<svg {...svg}><circle cx="12" cy="12" r="9" /><path d="m12 7 4 3-1.5 4.5h-5L8 10z" /></svg>);
}
function IconChat() {
  return (<svg {...svg}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z" /><path d="M8.5 8.5h7M8.5 12h4" /></svg>);
}
function IconCalendar() {
  return (<svg {...svg}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>);
}
function IconPerson() {
  return (<svg {...svg}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>);
}
