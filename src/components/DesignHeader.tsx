import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitch } from "./LanguageSwitch";

/**
 * Navy header from the Frontend Design boards:
 * "TAL3AB" in white, "Q8" in peach, and the tagline underneath.
 */
export function DesignHeader({ subtitle, href = "/home", isStaff = false }: { subtitle?: string; href?: string; isStaff?: boolean }) {
  const t = useTranslations("brand");
  const a = useTranslations("admin");
  return (
    <header className="rounded-b-3xl bg-navy px-5 pb-8 pt-5 text-white">
      <div className="flex items-start justify-between">
        <Link href={href} className="block">
          <span dir="ltr" className="block text-[28px] font-black leading-none tracking-tight">
            TAL3AB <span className="ms-2 text-peach">Q8</span>
          </span>
          <span className="mt-3 block text-xs font-medium uppercase tracking-[0.12em] text-mist">
            {subtitle ?? t("tagline")}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {isStaff && (
            <Link href="/admin" className="rounded-full bg-peach px-3 py-1.5 text-sm font-black text-navy">
              {a("shortcut")}
            </Link>
          )}
          <LanguageSwitch className="text-mist" />
        </div>
      </div>
    </header>
  );
}
