"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Wordmark } from "./brand/StarLogo";
import { SaduBorder } from "./brand/SaduBorder";
import { LanguageSwitch } from "./LanguageSwitch";

/** Tab bar from the Frontend Design boards: Explore · Play · Groups · Activity · Me */
const tabs = [
  { key: "explore", href: "/home", match: ["/home", "/discover", "/match", "/venue", "/coaches"], icon: IconCompass },
  { key: "play", href: "/play", match: ["/play", "/create", "/pay"], icon: IconBall },
  { key: "groups", href: "/groups", match: ["/groups", "/group"], icon: IconPeople },
  { key: "activity", href: "/activity", match: ["/activity"], icon: IconBell },
  { key: "me", href: "/me", match: ["/me", "/onboarding"], icon: IconPerson },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations();
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-white shadow-sm">
      <header className="overflow-hidden rounded-b-3xl bg-gulf text-pearl">
        <SaduBorder />
        <div className="flex items-start justify-between px-5 pb-6 pt-4">
          <Link href="/home" className="space-y-1">
            <Wordmark dark size={22} />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pearl/70">{t("brand.tagline")}</p>
          </Link>
          <LanguageSwitch />
        </div>
      </header>

      <main className="flex-1 px-5 pb-28 pt-6">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-xl px-3 pb-3">
        <ul className="grid grid-cols-5 rounded-2xl bg-[#eef0f0] shadow-sm">
          {tabs.map((tab) => {
            const active = tab.match.some((p) => pathname === p || pathname.startsWith(p + "/"));
            const Icon = tab.icon;
            return (
              <li key={tab.key}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold ${
                    active ? "text-turquoise" : "text-gulf/55"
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
function IconPeople() {
  return (<svg {...svg}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></svg>);
}
function IconBell() {
  return (<svg {...svg}><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 21h4" /></svg>);
}
function IconPerson() {
  return (<svg {...svg}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>);
}
