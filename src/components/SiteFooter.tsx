"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/** Bottom of every page: About link, copyright and the developer's signature. */
export function SiteFooter() {
  const t = useTranslations("footer");
  return (
    <footer className="mt-10 border-t border-line pt-5 text-center text-xs text-muted">
      <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        <Link href="/about" className="font-bold text-navy hover:text-teal">
          {t("about")}
        </Link>
        <Link href="/advertise" className="font-bold text-copper hover:text-teal">
          {t("advertise")}
        </Link>
        <Link href="/privacy" className="font-bold text-navy hover:text-teal">
          {t("privacy")}
        </Link>
        <Link href="/terms" className="font-bold text-navy hover:text-teal">
          {t("terms")}
        </Link>
      </nav>
      <p className="mt-2" dir="ltr">
        {t("rights", { year: new Date().getFullYear() })}
      </p>
      <p className="mt-1 font-mono tracking-wider text-muted/80" dir="ltr">
        Developer <span className="font-black text-copper">HMM</span>
      </p>
    </footer>
  );
}
