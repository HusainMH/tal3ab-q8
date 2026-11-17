"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Wordmark } from "./brand/StarLogo";
import { SaduBorder } from "./brand/SaduBorder";
import { LanguageSwitch } from "./LanguageSwitch";

const tabs = [
  { href: "/home", key: "home", icon: "⌂" },
  { href: "/discover", key: "discover", icon: "⌕" },
  { href: "/create", key: "create", icon: "+" },
  { href: "/groups", key: "groups", icon: "◎" },
  { href: "/me", key: "me", icon: "☺" },
] as const;

/** Phone-style frame for the player area: top bar + bottom tab bar. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-pearl">
      <SaduBorder />
      <header className="flex items-center justify-between bg-gulf px-4 py-3 text-pearl">
        <Link href="/">
          <Wordmark dark size={18} />
        </Link>
        <LanguageSwitch />
      </header>

      <main className="flex-1 px-4 py-6 pb-28">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-xl border-t border-sand/50 bg-white">
        <ul className="grid grid-cols-5">
          {tabs.map((tab) => {
            const active = pathname === tab.href || pathname.startsWith(tab.href + "/");
            const isCreate = tab.key === "create";
            return (
              <li key={tab.key}>
                <Link
                  href={tab.href}
                  className={`flex flex-col items-center gap-0.5 py-2 text-xs font-bold ${
                    active ? "text-sadu" : "text-gulf/70"
                  }`}
                >
                  <span
                    className={
                      isCreate
                        ? "grid h-9 w-9 place-items-center rounded-full bg-sadu text-xl text-pearl"
                        : "text-xl leading-9"
                    }
                    aria-hidden
                  >
                    {tab.icon}
                  </span>
                  {t(tab.key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
